<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'masjid_id' => 'required|exists:masjids,id',
            'category_id' => 'required|exists:categories,id',
            'donor_id' => 'nullable|exists:donors,id',
            'amount' => 'required|numeric|min:0',
            'transaction_type' => 'required|in:income,expense',
            'payment_method' => 'nullable|string|max:50',
            'description' => 'nullable|string|max:500',
            'proof_file' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:5120',
            'transaction_date' => 'nullable|date',
        ];
    }
}
