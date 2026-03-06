<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'masjid_id' => 'sometimes|exists:masjids,id',
            'category_id' => 'sometimes|exists:categories,id',
            'donor_id' => 'nullable|exists:donors,id',
            'amount' => 'sometimes|numeric|min:0',
            'transaction_type' => 'sometimes|in:income,expense',
            'payment_method' => 'nullable|string|max:50',
            'description' => 'nullable|string|max:500',
            'proof_file' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:5120',
            'transaction_date' => 'nullable|date',
        ];
    }
}
