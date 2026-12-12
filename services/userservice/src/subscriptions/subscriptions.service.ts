
import {
    Injectable,
    ConflictException,
    BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Stripe from 'stripe';

import { User } from '../users/entities/user.entity';

@Injectable()
export class SubscriptionsService {
    private stripe: Stripe;

    constructor(
        private readonly configService: ConfigService,

        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) {
        this.stripe = new Stripe(
            this.configService.getOrThrow<string>('STRIPE_SECRET_KEY'),
        );
    }

    // Check whether customer has an active Pro subscription
    private async hasPro(customerId: string): Promise<boolean> {
        const { data } = await this.stripe.subscriptions.list({
            customer: customerId,
            status: 'all',
            limit: 20,
        });

        return data.some(
            (subscription) =>
                subscription.status === 'active' ||
                subscription.status === 'trialing',
        );
    }

    // Create Checkout Session
    async createCheckoutSession(userId: number) {
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });

        if (!user) {
            throw new BadRequestException('User not found');
        }

        let customerId = user?.stripeCustomerId;

        // Create Stripe customer if one doesn't exist
        if (!customerId) {
            const customer = await this.stripe.customers.create({});

            customerId = customer.id;

            await this.userRepository.update(userId, {
                stripeCustomerId: customerId,
            });
        }

        // Check existing subscription
        if (await this.hasPro(customerId)) {
            throw new ConflictException('Already subscribed');
        }

        // Create Checkout Session
        const session = await this.stripe.checkout.sessions.create({
            mode: 'subscription',
            customer: customerId,
            line_items: [
                {
                    price: this.configService.getOrThrow<string>(
                        'STRIPE_PRICE_ID',
                    ),
                    quantity: 1,
                },
            ],
            success_url: `${this.configService.getOrThrow<string>(
                'CLIENT_URL',
            )}/subscriptions?checkout=success`,
            cancel_url: `${this.configService.getOrThrow<string>(
                'CLIENT_URL',
            )}/subscriptions`,
        });

        return { url: session.url };
    }

    // Create Customer Portal Session
    async createPortalSession(userId: number) {
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });

        if (!user || !user.stripeCustomerId) {
            throw new BadRequestException('No subscription found');
        }

        const session =
            await this.stripe.billingPortal.sessions.create({
                customer: user.stripeCustomerId,
                return_url: `${this.configService.getOrThrow<string>(
                    'CLIENT_URL',
                )}/subscriptions`,
            });

        return { url: session.url };
    }

    // Handle Stripe Webhook
    async handleWebhook(
        rawBody: Buffer,
        signature: string,
    ) {
        let event: Stripe.Event;
        try {
            event = this.stripe.webhooks.constructEvent(
                rawBody,
                signature,
                this.configService.getOrThrow<string>(
                    'STRIPE_WEBHOOK_SECRET',
                ),
            );
        } catch {
            throw new BadRequestException(
                'Invalid Stripe webhook signature',
            );
        }

        if (event.type.startsWith('customer.subscription.')) {
            const subscription =
                event.data.object as Stripe.Subscription;

            const customerId = subscription.customer as string;

            // Retrieve current subscription state
            const hasPro = await this.hasPro(customerId);

            // Update user plan
            await this.userRepository.update(
                { stripeCustomerId: customerId },
                {
                    plan: hasPro ? 'pro' : 'free',
                    subscriptionId: hasPro ? subscription.id : null,
                },
            );
        }

        return { received: true };
    }
}
