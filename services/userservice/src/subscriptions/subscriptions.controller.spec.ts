import { BadRequestException } from '@nestjs/common';
import { SubscriptionsController } from './subscriptions.controller';
import { SubscriptionsService } from './subscriptions.service';

describe('SubscriptionsController', () => {
  let controller: SubscriptionsController;
  let subscriptionsService: jest.Mocked<SubscriptionsService>;

  beforeEach(() => {
    subscriptionsService = {
      createCheckoutSession: jest.fn(),
      createPortalSession: jest.fn(),
      handleWebhook: jest.fn(),
    } as unknown as jest.Mocked<SubscriptionsService>;
    controller = new SubscriptionsController(subscriptionsService);
  });

  it('creates a checkout session for the authenticated user', async () => {
    subscriptionsService.createCheckoutSession.mockResolvedValue({ url: 'checkout-url' });

    await expect(controller.checkout({ user: { _id: '12' } })).resolves.toEqual({
      url: 'checkout-url',
    });
    expect(subscriptionsService.createCheckoutSession).toHaveBeenCalledWith(12);
  });

  it('creates a portal session for the authenticated user', async () => {
    subscriptionsService.createPortalSession.mockResolvedValue({ url: 'portal-url' });

    await expect(controller.portal({ user: { _id: 12 } })).resolves.toEqual({
      url: 'portal-url',
    });
    expect(subscriptionsService.createPortalSession).toHaveBeenCalledWith(12);
  });

  it('forwards the raw body and Stripe signature to the webhook handler', async () => {
    const rawBody = Buffer.from('payload');
    subscriptionsService.handleWebhook.mockResolvedValue({ received: true });

    await expect(
      controller.webhook({ rawBody } as never, 'stripe-signature'),
    ).resolves.toEqual({ received: true });
    expect(subscriptionsService.handleWebhook).toHaveBeenCalledWith(
      rawBody,
      'stripe-signature',
    );
  });

  it('rejects webhook requests missing the raw body', async () => {
    await expect(
      controller.webhook({ rawBody: undefined } as never, 'stripe-signature'),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(subscriptionsService.handleWebhook).not.toHaveBeenCalled();
  });

  it('rejects webhook requests missing the signature', async () => {
    await expect(
      controller.webhook({ rawBody: Buffer.from('payload') } as never, undefined),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(subscriptionsService.handleWebhook).not.toHaveBeenCalled();
  });
});
