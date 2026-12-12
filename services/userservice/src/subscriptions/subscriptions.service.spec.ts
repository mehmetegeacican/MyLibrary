import { BadRequestException, ConflictException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { Repository } from 'typeorm';
import { SubscriptionsService } from './subscriptions.service';
import { User } from '../users/entities/user.entity';

describe('SubscriptionsService', () => {
  let service: SubscriptionsService;
  let userRepository: jest.Mocked<Pick<Repository<User>, 'findOne' | 'update'>>;
  let stripe: Stripe;
  const configValues: Record<string, string> = {
    STRIPE_SECRET_KEY: 'sk_test_unit_test',
    STRIPE_PRICE_ID: 'price_test',
    CLIENT_URL: 'https://client.test',
    STRIPE_WEBHOOK_SECRET: 'whsec_test',
  };

  beforeEach(() => {
    userRepository = {
      findOne: jest.fn(),
      update: jest.fn(),
    };
    service = new SubscriptionsService(
      {
        getOrThrow: jest.fn((key: string) => configValues[key]),
      } as unknown as ConfigService,
      userRepository as unknown as Repository<User>,
    );
    stripe = service['stripe'];
    jest.spyOn(stripe.customers, 'create').mockResolvedValue({ id: 'cus_new' } as never);
    jest.spyOn(stripe.subscriptions, 'list').mockResolvedValue({ data: [] } as never);
    jest.spyOn(stripe.checkout.sessions, 'create').mockResolvedValue({ url: 'checkout-url' } as never);
    jest.spyOn(stripe.billingPortal.sessions, 'create').mockResolvedValue({ url: 'portal-url' } as never);
    jest.spyOn(stripe.webhooks, 'constructEvent');
  });

  it('creates a checkout session for an existing Stripe customer', async () => {
    userRepository.findOne.mockResolvedValue({
      id: 5,
      stripeCustomerId: 'cus_123',
    } as User);
    jest.spyOn(stripe.subscriptions, 'list').mockResolvedValue({
      data: [],
    } as never);
    jest.spyOn(stripe.checkout.sessions, 'create').mockResolvedValue({
      url: 'https://checkout.test/session',
    } as never);

    await expect(service.createCheckoutSession(5)).resolves.toEqual({
      url: 'https://checkout.test/session',
    });
    expect(userRepository.findOne).toHaveBeenCalledWith({ where: { id: 5 } });
    expect(stripe.checkout.sessions.create).toHaveBeenCalledWith({
      mode: 'subscription',
      customer: 'cus_123',
      line_items: [{ price: 'price_test', quantity: 1 }],
      success_url: 'https://client.test/subscriptions?checkout=success',
      cancel_url: 'https://client.test/subscriptions',
    });
  });

  it('creates and persists a Stripe customer when starting checkout', async () => {
    userRepository.findOne.mockResolvedValue({ id: 5 } as User);
    jest.spyOn(stripe.customers, 'create').mockResolvedValue({ id: 'cus_new' } as never);
    jest.spyOn(stripe.subscriptions, 'list').mockResolvedValue({ data: [] } as never);
    jest.spyOn(stripe.checkout.sessions, 'create').mockResolvedValue({ url: 'checkout-url' } as never);

    await expect(service.createCheckoutSession(5)).resolves.toEqual({ url: 'checkout-url' });
    expect(userRepository.update).toHaveBeenCalledWith(5, {
      stripeCustomerId: 'cus_new',
    });
    expect(stripe.checkout.sessions.create).toHaveBeenCalledWith(
      expect.objectContaining({ customer: 'cus_new' }),
    );
  });

  it('rejects checkout when the user does not exist', async () => {
    userRepository.findOne.mockResolvedValue(null);

    await expect(service.createCheckoutSession(5)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(stripe.customers.create).not.toHaveBeenCalled();
  });

  it('rejects checkout when the customer already has an active subscription', async () => {
    userRepository.findOne.mockResolvedValue({
      id: 5,
      stripeCustomerId: 'cus_123',
    } as User);
    jest.spyOn(stripe.subscriptions, 'list').mockResolvedValue({
      data: [{ status: 'active' }],
    } as never);

    await expect(service.createCheckoutSession(5)).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(stripe.checkout.sessions.create).not.toHaveBeenCalled();
  });

  it('creates a portal session for a user with a Stripe customer', async () => {
    userRepository.findOne.mockResolvedValue({
      id: 5,
      stripeCustomerId: 'cus_123',
    } as User);
    jest.spyOn(stripe.billingPortal.sessions, 'create').mockResolvedValue({
      url: 'https://portal.test/session',
    } as never);

    await expect(service.createPortalSession(5)).resolves.toEqual({
      url: 'https://portal.test/session',
    });
    expect(stripe.billingPortal.sessions.create).toHaveBeenCalledWith({
      customer: 'cus_123',
      return_url: 'https://client.test/subscriptions',
    });
  });

  it('rejects portal requests without an associated Stripe customer', async () => {
    userRepository.findOne.mockResolvedValue({ id: 5 } as User);

    await expect(service.createPortalSession(5)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(stripe.billingPortal.sessions.create).not.toHaveBeenCalled();
  });

  it('updates the plan when a subscription webhook is received', async () => {
    const event = {
      type: 'customer.subscription.updated',
      data: { object: { id: 'sub_123', customer: 'cus_123' } },
    };
    jest.spyOn(stripe.webhooks, 'constructEvent').mockReturnValue(event as Stripe.Event);
    jest.spyOn(stripe.subscriptions, 'list').mockResolvedValue({
      data: [{ status: 'active' }],
    } as never);

    await expect(
      service.handleWebhook(Buffer.from('payload'), 'signature'),
    ).resolves.toEqual({ received: true });
    expect(userRepository.update).toHaveBeenCalledWith(
      { stripeCustomerId: 'cus_123' },
      { plan: 'pro', subscriptionId: 'sub_123' },
    );
  });

  it('rejects an invalid webhook signature', async () => {
    jest.spyOn(stripe.webhooks, 'constructEvent').mockImplementation(() => {
      throw new Error('invalid signature');
    });

    await expect(
      service.handleWebhook(Buffer.from('payload'), 'signature'),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(userRepository.update).not.toHaveBeenCalled();
  });
});
