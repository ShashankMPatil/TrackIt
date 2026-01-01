import { Platform, PermissionsAndroid, Alert } from 'react-native';
import SmsAndroid from 'react-native-sms-android';

export class SmsTransactionService {
    constructor() {
        this.listeners = [];
        this.isListening = false;
    }

    // Enhanced SMS parsing for multiple Indian banks and UPI providers
    parseTransactionSMS = (smsBody, sender) => {
        console.log(`Parsing SMS from ${sender}: ${smsBody}`);
        
        // Enhanced patterns for Indian banks and UPI providers
        const patterns = [
            // HDFC UPI Sent pattern: "Sent Rs.X From HDFC Bank A/C *XXXX To MERCHANT"
            {
                regex: /Sent\s+(?:Rs\.?|INR|₹)\s*([\d,]+\.?\d*)\s+From.*?To\s+([A-Za-z0-9\s\.@-]+?)\s+(?:On|Ref)/i,
                type: 'debit'
            },
            // SBI Credit pattern: "your A/c X57-credited by Rs.X transfer from MERCHANT"
            {
                regex: /A\/c.*?credited\s+by\s+(?:Rs\.?|INR|₹)\s*([\d,]+\.?\d*).*?from\s+([A-Za-z0-9\s\.@-]+?)\s+(?:Ref|on)/i,
                type: 'credit'
            },
            // Canara Bank Debit pattern: "INR X has been DEBITED to your account"
            {
                regex: /(?:Rs\.?|INR|₹)\s*([\d,]+\.?\d*)\s*has\s+been\s+DEBITED\s+to\s+your\s+account.*?(?:Total|Dial)/i,
                type: 'debit',
                merchant: 'Bank Transaction'
            },
            // Standard UPI pattern: "Rs.X debited/credited from/to account"
            {
                regex: /(?:Rs\.?|INR|₹)\s*([\d,]+\.?\d*)\s*(?:debited|charged|paid|spent|sent)\s+from.*?(?:to|at|via)\s+([A-Za-z0-9\s\.@-]+?)(?:\s+(?:on|ref|upi|id|via)|$)/i,
                type: 'debit'
            },
            {
                regex: /(?:Rs\.?|INR|₹)\s*([\d,]+\.?\d*)\s*(?:credited|received|deposited)\s+(?:to|in).*?(?:from|by)\s+([A-Za-z0-9\s\.@-]+?)(?:\s+(?:on|ref|upi|id|via)|$)/i,
                type: 'credit'
            },
            // PhonePe/Paytm/GooglePay patterns
            {
                regex: /(?:sent|paid|transferred)\s+(?:Rs\.?|₹)\s*([\d,]+\.?\d*)\s+to\s+([A-Za-z0-9\s\.@-]+?)(?:\s+(?:via|using|on)|$)/i,
                type: 'debit'
            },
            // Bank debit card patterns
            {
                regex: /(?:Rs\.?|₹)\s*([\d,]+\.?\d*)\s+(?:debited|charged)\s+.*?at\s+([A-Za-z0-9\s\.@-]+?)(?:\s+(?:on|card)|$)/i,
                type: 'debit'
            },
            // ATM withdrawal
            {
                regex: /(?:Rs\.?|₹)\s*([\d,]+\.?\d*)\s+withdrawn.*?from\s+ATM.*?([A-Za-z0-9\s\.@-]+?)(?:\s+(?:on|card)|$)/i,
                type: 'debit'
            }
        ];

        // Try each pattern
        for (const pattern of patterns) {
            const match = smsBody.match(pattern.regex);
            if (match) {
                const amount = parseFloat(match[1].replace(/,/g, ''));
                let merchant = pattern.merchant || (match[2] ? match[2].trim() : 'Unknown');
                
                // Clean up merchant name
                merchant = this.cleanMerchantName(merchant);
                
                return {
                    amount,
                    type: pattern.type,
                    merchant,
                    date: Date.now(),
                    rawText: smsBody,
                    sender: sender
                };
            }
        }

        return null;
    };

    cleanMerchantName = (merchant) => {
        // Remove common suffixes and clean up
        return merchant
            .replace(/\s*(UPI|Ref|No|Bal|Avl|ID|VIA|USING|ON).*$/gi, '')
            .replace(/^\s*-\s*/, '')
            .replace(/\s{2,}/g, ' ')
            .trim()
            .substring(0, 50); // Limit length
    };

    // Check if SMS is from a financial institution
    isFinancialSMS = (sender, body) => {
        const financialSenders = [
            // Banks
            'HDFC', 'ICICI', 'SBI', 'AXIS', 'KOTAK', 'CITI', 'HSBC', 'BOI', 'PNB', 'CANBANK',
            // UPI Apps
            'PAYTM', 'PHONEPE', 'GPAY', 'GOOGLEPAY', 'AMAZONPAY', 'MOBIKWIK', 'FREECHARGE',
            // Other financial
            'BHARATPE', 'WHATSAPP', 'BANKMSG', 'BANKING'
        ];

        const financialKeywords = [
            'debited', 'credited', 'paid', 'received', 'withdrawn', 'deposited',
            'transaction', 'payment', 'upi', 'transfer', 'balance', 'account'
        ];

        const senderMatch = financialSenders.some(fs => 
            sender.toUpperCase().includes(fs)
        );

        const bodyMatch = financialKeywords.some(keyword => 
            body.toLowerCase().includes(keyword)
        );

        return senderMatch || bodyMatch;
    };

    // Request SMS permissions
    requestSMSPermission = async () => {
        if (Platform.OS !== 'android') {
            Alert.alert('SMS Reading', 'SMS reading is only available on Android devices.');
            return false;
        }

        try {
            const granted = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.READ_SMS,
                {
                    title: 'SMS Permission Required',
                    message: 'TrackIt needs access to SMS to automatically detect your transactions.',
                    buttonNeutral: 'Ask Me Later',
                    buttonNegative: 'Cancel',
                    buttonPositive: 'OK',
                }
            );

            const receiveGranted = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.RECEIVE_SMS,
                {
                    title: 'SMS Permission Required',
                    message: 'TrackIt needs access to receive SMS to detect new transactions.',
                    buttonNeutral: 'Ask Me Later',
                    buttonNegative: 'Cancel',
                    buttonPositive: 'OK',
                }
            );

            return granted === PermissionsAndroid.RESULTS.GRANTED && 
                   receiveGranted === PermissionsAndroid.RESULTS.GRANTED;
        } catch (err) {
            console.warn('SMS permission error:', err);
            return false;
        }
    };

    // Start listening for SMS messages
    startListening = async () => {
        if (Platform.OS !== 'android') {
            console.log('SMS listening only available on Android');
            return false;
        }

        const hasPermission = await this.requestSMSPermission();
        if (!hasPermission) {
            Alert.alert('Permission Denied', 'SMS permissions are required to auto-detect transactions.');
            return false;
        }

        if (this.isListening) {
            console.log('Already listening for SMS');
            return true;
        }

        try {
            // Listen for incoming SMS
            const subscription = SmsAndroid.addListener((event) => {
                const { originatingAddress, body } = event;
                console.log(`Received SMS from ${originatingAddress}`);
                
                if (this.isFinancialSMS(originatingAddress, body)) {
                    console.log('Processing financial SMS...');
                    const parsed = this.parseTransactionSMS(body, originatingAddress);
                    
                    if (parsed) {
                        console.log('Transaction detected:', parsed);
                        this.notifyListeners(parsed);
                    }
                }
            });

            this.isListening = true;
            console.log('Started SMS listening');
            return true;
        } catch (error) {
            console.error('Error starting SMS listener:', error);
            return false;
        }
    };

    // Stop listening
    stopListening = () => {
        if (Platform.OS !== 'android' || !this.isListening) {
            return;
        }

        try {
            SmsAndroid.removeAllListeners();
            this.isListening = false;
            console.log('Stopped SMS listening');
        } catch (error) {
            console.error('Error stopping SMS listener:', error);
        }
    };

    // Add transaction listener
    addListener = (callback) => {
        this.listeners.push(callback);
        return () => {
            this.listeners = this.listeners.filter(l => l !== callback);
        };
    };

    // Notify all listeners
    notifyListeners = (transaction) => {
        this.listeners.forEach(listener => {
            try {
                listener(transaction);
            } catch (error) {
                console.error('Error in SMS listener callback:', error);
            }
        });
    };

    // Read recent SMS for testing/initial sync
    readRecentSMS = async (limit = 10) => {
        if (Platform.OS !== 'android') {
            return [];
        }

        const hasPermission = await this.requestSMSPermission();
        if (!hasPermission) {
            return [];
        }

        try {
            const filter = {
                box: 'inbox',
                maxCount: limit,
                indexFrom: 0
            };

            return new Promise((resolve) => {
                SmsAndroid.list(
                    JSON.stringify(filter),
                    (fail) => {
                        console.log('Failed to read SMS:', fail);
                        resolve([]);
                    },
                    (count, smsList) => {
                        console.log(`Found ${count} SMS messages`);
                        const transactions = [];
                        
                        try {
                            const messages = JSON.parse(smsList);
                            for (const sms of messages) {
                                if (this.isFinancialSMS(sms.address, sms.body)) {
                                    const parsed = this.parseTransactionSMS(sms.body, sms.address);
                                    if (parsed) {
                                        parsed.date = parseInt(sms.date);
                                        transactions.push(parsed);
                                    }
                                }
                            }
                        } catch (parseError) {
                            console.error('Error parsing SMS list:', parseError);
                        }
                        
                        resolve(transactions);
                    }
                );
            });
        } catch (error) {
            console.error('Error reading recent SMS:', error);
            return [];
        }
    };


}

// Create singleton instance
export const smsService = new SmsTransactionService();