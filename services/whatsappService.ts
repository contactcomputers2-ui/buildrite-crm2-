
// This is a mock service to simulate sending a WhatsApp message.
// In a real application, this would interact with the WhatsApp Business API.

export const sendWhatsAppMessage = (phone: string, message: string): Promise<{ success: true }> => {
  console.log(`Sending WhatsApp message to ${phone}: "${message}"`);
  return new Promise(resolve => {
    // Simulate network delay
    setTimeout(() => {
      resolve({ success: true });
    }, 50); // a small delay per message
  });
};
