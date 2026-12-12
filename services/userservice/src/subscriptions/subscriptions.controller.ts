
import {
    Controller,
    Post,
    UseGuards,
    Req,
    Headers,
    RawBodyRequest,
    BadRequestException,
} from '@nestjs/common';

import type { Request } from 'express';
import { SubscriptionsService } from './subscriptions.service';

@Controller('api/v2/subscriptions')
export class SubscriptionsController {
    constructor(
        private readonly subscriptionsService: SubscriptionsService,
    ) { }

    // POST /api/v2/subscriptions/checkout
    @Post('checkout')
    async checkout(@Req() req: any) {
        console.log('Received checkout request for user:', req.user);
        return this.subscriptionsService.createCheckoutSession(
            Number(req.user._id),
        );
    }

    // POST /api/v2/subscriptions/portal
    @Post('portal')
    async portal(@Req() req: any) {
        return this.subscriptionsService.createPortalSession(
            Number(req.user._id),
        );
    }

    // POST /api/v2/subscriptions/webhook
    @Post('webhook')
    async webhook(
        @Req() req: RawBodyRequest<Request>,
        @Headers('stripe-signature') signature: string,
    ) {
        console.log('STRIPE WEBHOOK RECEIVED');

        if (!req.rawBody || !signature) {
            throw new BadRequestException('Missing webhook body or signature');
        }

        return this.subscriptionsService.handleWebhook(
            req.rawBody,
            signature,
        );
    }
}
