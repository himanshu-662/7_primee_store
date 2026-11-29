# 7PRIMEE – MOBILE STORE

## Four-Role User Management and RBAC Architecture

Update the existing application to support exactly four primary user types:

1. CUSTOMER
2. SUPER_ADMIN
3. STORE_MANAGER
4. DELIVERY_PARTNER

Do not introduce additional primary user roles.

### CUSTOMER

Permissions:

*   Register, login and manage profile.
*   Browse and search products.
*   Add products to cart and wishlist.
*   Place orders and make payments.
*   Select store pickup or local delivery.
*   Track orders.
*   Request cancellations and returns.
*   Submit product reviews.
*   View invoices and purchase history.

### SUPER\_ADMIN

Permissions:

*   Complete platform access.
*   Create, read, update and deactivate users.
*   Manage Store Managers and Delivery Partners.
*   Manage products, categories and brands.
*   Manage inventory and suppliers.
*   Manage all online and POS orders.
*   Manage payments, refunds and transactions.
*   Manage delivery assignments.
*   Manage coupons and promotions.
*   Access business analytics and reports.
*   Configure website and store settings.
*   Access audit logs and system configuration.

### STORE\_MANAGER

Permissions:

*   Manage products, categories and brands.
*   Manage inventory and stock adjustments.
*   Manage suppliers and purchase records.
*   Manage customers.
*   Create and manage POS bills.
*   Process online orders.
*   Manage store pickup orders.
*   Assign Delivery Partners.
*   Manage returns and warranty requests.
*   View store sales and inventory reports.
*   Manage daily store operations.

The Store Manager must not access sensitive Super Admin settings, global permissions, or unrestricted financial configurations.

### DELIVERY\_PARTNER

Permissions:

*   Login to personal delivery account.
*   View assigned deliveries only.
*   View relevant customer delivery details.
*   View delivery addresses.
*   Access navigation assistance.
*   Update delivery status.
*   Record successful delivery.
*   Record failed delivery with reason.
*   Upload delivery proof.
*   Record COD collection.
*   View personal delivery history and performance.
*   Update personal profile.

Delivery Partners must never access:

*   Product management.
*   Inventory management.
*   Other customers’ records.
*   Unassigned orders.
*   Store revenue reports.
*   Administrative settings.

### RBAC IMPLEMENTATION

Implement:

*   Four primary role definitions.
*   Centralized permissions.
*   Server-side authorization.
*   Protected API routes.
*   Role-based dashboard routing.
*   Role-specific navigation.
*   Secure session handling.
*   Audit logging.
*   Permission validation for every sensitive action.

### CRUD RULES

Use appropriate CRUD permissions for each module.

Important:

*   Customers can only manage their own records.
*   Delivery Partners can only manage their assigned delivery tasks.
*   Store Managers can manage daily store operations.
*   Super Admin has complete administrative authority.
*   Financial records must never be hard-deleted.
*   Every important modification must be auditable.

### DATABASE

Implement or update:

*   users
*   roles
*   permissions
*   user\_roles
*   role\_permissions
*   customers
*   employees
*   delivery\_assignments
*   delivery\_status\_history
*   audit\_logs

Reuse existing tables and relationships where possible.

## **Permissions and CRUD matrix**

| Module | Customer | Super Admin | Store Manager | Delivery Partner |
| --- | --- | --- | --- | --- |
| Products | Read | Full CRUD | Full CRUD | — |
| Categories | Read | Full CRUD | Full CRUD | — |
| Customers | Own data | Full CRUD | Manage | Assigned order details |
| Inventory | — | Full CRUD | Full CRUD | — |
| Orders | Own orders | Full CRUD | Full CRUD | Assigned orders |
| POS billing | — | Full CRUD | Full CRUD | — |
| Payments | Own payments | Full access | View/manage | COD collection status |
| Deliveries | Track own | Full control | Assign/manage | Assigned deliveries |
| Returns | Request | Full control | Manage | — |
| Reports | — | Full | Store reports | Own delivery history |
| Employees | — | Full CRUD | — | Own profile |
| Settings | Own preferences | Full CRUD | Limited | Own preferences |

*Full CRUD on financial and historical records means controlled corrections, cancellations, reversals and archival—not unrestricted deletion.*

### FINAL REQUIREMENT

Preserve the existing application and its functionality.

Build four distinct dashboards with separate permissions, navigation, APIs and workflows.

Do not create separate Cashier, Inventory Manager, Support Staff or Order Fulfillment roles. Their operational responsibilities should be handled through Store Manager permissions and workflows.

Ensure all four roles work correctly across the online store and physical retail operations.