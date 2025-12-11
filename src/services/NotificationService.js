export const parseNotification = (text) => {
    // Basic Regex for Indian UPI/Bank SMS
    // Example: "Rs. 420.00 debited from a/c XX1234 to GOOGLE PAY on 01-12-25..."
    // Example: "Sent Rs. 100.00 to SHASHANK via UPI..."

    const amountRegex = /(?:Rs\.?|INR|₹)\s*([\d,]+\.?\d*)/i;
    const debitRegex = /debited|sent|paid|purchase|spent/i;
    const creditRegex = /credited|received|deposited/i;
    const merchantRegex = /(?:to|at|from)\s+([A-Za-z0-9\s\.]+?)(?:\s+(?:on|via|ref|bal)|$)/i;

    const amountMatch = text.match(amountRegex);
    if (!amountMatch) return null;

    const amount = parseFloat(amountMatch[1].replace(/,/g, ''));
    const isDebit = debitRegex.test(text);
    const isCredit = creditRegex.test(text);

    if (!isDebit && !isCredit) return null; // Can't determine type

    const type = isDebit ? 'debit' : 'credit';

    const merchantMatch = text.match(merchantRegex);
    let merchant = merchantMatch ? merchantMatch[1].trim() : 'Unknown';

    // Cleanup merchant name
    merchant = merchant.replace(/UPI|Ref|No|Bal|Avl/gi, '').trim();

    return {
        amount,
        type,
        merchant,
        date: Date.now(),
        rawText: text,
    };
};

// Mock listener for development
let listeners = [];

export const subscribeToNotifications = (callback) => {
    listeners.push(callback);
    return () => {
        listeners = listeners.filter(l => l !== callback);
    };
};

export const simulateNotification = (text) => {
    const parsed = parseNotification(text);
    if (parsed) {
        listeners.forEach(l => l(parsed));
    }
};
