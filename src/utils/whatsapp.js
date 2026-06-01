/**
 * WhatsApp Utility Functions
 * 
 * These functions generate wa.me links for WhatsApp integration.
 * All messages are URL-encoded for proper delivery.
 */

import config from '../config';

/**
 * Generate a general WhatsApp link for the floating button
 * @returns {string} WhatsApp deep link
 */
export function getGeneralWhatsAppLink() {
    const message = `Hi! I'm interested in your laptop and repair services. Can you please help me?`;
    return `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Generate a WhatsApp link for service enquiry
 * @param {string} serviceName - Name of the service
 * @returns {string} WhatsApp deep link with pre-filled message
 */
export function getServiceEnquiryLink(serviceName) {
    const message = `Hi! I need help with: *${serviceName}*

Could you please provide more details about this service, including pricing and availability?

Thank you!`;
    return `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Generate a WhatsApp link for laptop enquiry
 * @param {object} laptop - Laptop object with specs
 * @returns {string} WhatsApp deep link with pre-filled message
 */
export function getLaptopEnquiryLink(laptop) {
    const price = Number(laptop.price);
    const hasPrice = Number.isFinite(price);
    const details = [
        laptop.processor ? `• Processor: ${laptop.processor}` : null,
        laptop.ram ? `• RAM: ${laptop.ram}` : null,
        laptop.storage ? `• Storage: ${laptop.storage}` : null,
        laptop.graphics ? `• Graphics: ${laptop.graphics}` : null,
        laptop.display ? `• Display: ${laptop.display}` : null,
        laptop.condition ? `• Condition: ${laptop.condition}` : null,
        laptop.warranty ? `• Warranty: ${laptop.warranty}` : null,
        laptop.brand ? `• Brand: ${laptop.brand}` : null,
        laptop.stock !== undefined ? `• Stock: ${laptop.stock}` : null,
        laptop.description ? `• Notes: ${laptop.description}` : null,
    ].filter(Boolean);

    const specsBlock = details.length > 0
        ? `📋 *Specifications:*\n${details.join('\n')}\n\n`
        : '';

    const message = `Hi! I'm interested in this laptop:

*${laptop.name}*

${specsBlock}💰 *Price:* ${hasPrice ? `₹${price.toLocaleString('en-IN')}` : 'Please share price details'}

Is this available? Please share more details.`;
    return `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Format price in Indian Rupees
 * @param {number} price - Price in INR
 * @returns {string} Formatted price
 */
export function formatPrice(price) {
    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice)) {
        return 'Price on request';
    }

    return `₹${numericPrice.toLocaleString('en-IN')}`;
}
