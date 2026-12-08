import type { Access, PayloadRequest } from 'payload'

export const isStaff = (user: PayloadRequest['user'] | undefined) => user?.collection === 'admins'
export const isCustomer = (user: PayloadRequest['user']) => user?.collection === 'users'
export const staffOnly: Access = ({ req }) => isStaff(req.user)
export const deny = () => false

// This cannot be supplied through the public Payload API.
export const checkoutAuthority = Symbol.for('allsoles.checkout-authority')
export const checkoutContext = () => ({ allsolesCheckout: checkoutAuthority })
export const isCheckout = (req: PayloadRequest) =>
  isCustomer(req.user) && req.context.allsolesCheckout === checkoutAuthority

export const signupAuthority = Symbol.for('allsoles.signup-authority')
