# ونش وصيانة غزة

Help drivers in Gaza arrange towing and approve a repair from their phone. Write short conversational Arabic in RTL. Explain payment timing before booking.

## Visual system
The original site and tailwind.config.ts supply Tajawal, slate canvas #f8fafc, white #ffffff surfaces, ink #0f172a, secondary #475569, rules #e2e8f0, primary #026ac8 and hover #0354a2. Keep existing status colors with text labels. Use 900 for 34–61px display type, 700 for buttons and 16–18px body copy at regular weight.

## Layout and example
Use a 1152px centered frame with 20px gutters and ruled sections. In src/app/page.tsx show the round trip fee from settings beside the request action. Pair it with public/tow.svg, a static side view of a loaded flatbed. Keep the whole truck below the action on phones. Use linework and the brand blues for new illustrations. Show an unrated shop as جديد.

## Review
Check RTL order at 390 and 1360px, phone number direction, keyboard focus, readable text, price accuracy and reduced motion. Use the 8px radius service-action in src/app/globals.css and the header in src/components/layout/Navbar.tsx. Only transition color when motion is allowed. See /brand for examples.

References include the original service, its booking form and the DesignTaste workflow at https://github.com/ethanplusai/designtaste.
