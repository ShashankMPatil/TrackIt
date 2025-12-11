export interface Transaction {
    id: number;
    amount: number;
    type: 'credit' | 'debit';
    categoryId: number;
    categoryName?: string;
    categoryIcon?: string;
    categoryColor?: string;
    note?: string;
    date: number;
    merchant?: string;
    rawSms?: string;
}

export interface Category {
    id: number;
    name: string;
    icon: string;
    color: string;
    type: 'income' | 'expense';
}

export interface ParsedTransaction {
    amount: number;
    type: 'credit' | 'debit';
    merchant: string;
    date: number;
    rawText: string;
}
