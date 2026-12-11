# Delivery-System
# Sweets of Stars Delivery System

## Project overview
Sweets of Stars Delivery System is a web-based ordering and delivery management project developed for Sweets of Stars, a sweets business owned by Lehlogonolo Masemola. The project was shaped by discussions with the owner about the challenge of managing administration and deliveries largely alone.

The goal is to organise the process from customer ordering through to driver assignment and delivery-status updates. The system is designed for three user groups: customers, the administrator/business owner, and delivery drivers.

## Problem being addressed
Managing customer orders, business administration, and deliveries at the same time can place a heavy workload on one person. It can make it harder to organise orders, coordinate deliveries, keep customers informed, and deliver on time. The system provides a central place to manage orders and delivery progress.

## Main features
### Customers
- Register and log in.
- Browse available products.
- Add products to a shopping cart.
- Proceed through checkout and place an order.

### Administrator
- View customer orders on the admin dashboard.
- Manage products.
- Assign orders to delivery drivers.
- Monitor order and delivery statuses.

### Delivery drivers
- View orders assigned to them.
- Update the delivery status as an order progresses.

## Recommended operating approach
As part of the proposed solution, the project recommends that Sweets of Stars consider using at least three delivery drivers so the owner can focus more on administration and overseeing the business. This is a recommendation included in the project, not a claim that three drivers have already been hired.

## Technology
- Frontend: React and TypeScript
- Backend: Node.js, Express, and TypeScript
- Database: PostgreSQL
- Database administration: pgAdmin
- Hosting/deployment: Render

## Database overview
The database includes tables for users, products, orders, and order items. User records include a role so the system can distinguish customers, administrators, and drivers. Passwords are stored as password hashes rather than plain-text passwords. Orders store customer and delivery information, order totals, statuses, and the assigned driver.

## Order workflow
1. A customer registers or logs in.
2. The customer browses products, adds items to the cart, and places an order at checkout.
3. The administrator views the order in the admin dashboard.
4. The administrator assigns the order to a driver.
5. The assigned driver sees the order on the driver dashboard and updates its status.
6. The administrator can monitor the order through its delivery progress.

## Testing evidence
The following features were tested during development: customer registration and login; product display; adding products to the cart; checkout and order placement; an order appearing on the administrator dashboard; an assigned order appearing on the selected driver's dashboard; and the driver delivery-status workflow. These are functional test observations. They do not represent formal customer survey results, independent demand research, or verified business-performance improvements. No customer quotations or formal interview feedback are included unless collected separately and approved for use.

## Future improvements
Potential future work includes secure online payments, automated SMS and email notifications, live delivery tracking, customer reviews and ratings, saved customer addresses, and further improvements to the website's design, accessibility, and mobile experience.

## Important note
This README describes the project based on the features and tests reported during development. Confirm environment variable names, deployment URLs, and exact setup commands from the current source code and Render configuration before publishing technical installation instructions.
