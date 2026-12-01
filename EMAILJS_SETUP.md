# EmailJS order email setup

1. In EmailJS, connect the mailbox that should receive order notifications.
2. Create an email template with these settings:
   - **To Email:** `{{to_email}}` or `{{email}}` (both are set to the address in `VITE_EMAILJS_TO_EMAIL`), or enter the owner's address directly.
   - **Reply To:** `{{reply_to}}`
   - **Subject:** `New Lily Lane order {{order_id}}`
   - **Body variables:** Add the variables after their labels in the template body: `Name: {{customer_name}}`, `Phone: {{customer_phone}}`, and `Address: {{delivery_address}}`. To show notes only when provided, add `{{#order_notes}}Order notes: {{order_notes}}{{/order_notes}}`. Inside the `{{#orders}}...{{/orders}}` loop, set the item image source to `{{image_url}}` (for example, `<img src="{{image_url}}" alt="{{name}}">`). The app sends each order's `name`, `units`, `price`, and absolute `image_url`, plus `{{order_id}}`, `{{customer_email}}`, `{{cost.total}}`, `{{order_items}}`, and `{{order_total}}`.
   - Product image URLs must be publicly reachable for email clients to display them. Localhost image URLs only work in the browser running the local site, so verify images from the deployed site.
3. Copy `.env.example` to `.env.local` and fill in the service ID, template ID, account public key, and recipient email address.
4. Restart the Vite development server after changing `.env.local`.

The browser app uses EmailJS's public key. Do not put an EmailJS private key or an email account password in this file.
