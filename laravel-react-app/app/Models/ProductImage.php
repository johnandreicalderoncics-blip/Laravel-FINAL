<?php

namespace App\Models;

use Database\Factories\ProductImageFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A product's photo, stored in the database. Only load it to send the photo
 * itself: listing pages read products.image, the photo's checksum, instead.
 */
class ProductImage extends Model
{
    /** @use HasFactory<ProductImageFactory> */
    use HasFactory;

    protected $primaryKey = 'product_id';

    public $incrementing = false;

    protected $fillable = [
        'product_id',
        'mime_type',
        'data',
    ];

    protected $hidden = [
        'data',
    ];

    /**
     * Keep the product's image checksum in step with the stored photo.
     */
    protected static function booted(): void
    {
        static::saved(function (ProductImage $productImage): void {
            Product::query()
                ->whereKey($productImage->product_id)
                ->update(['image' => sha1($productImage->contents())]);
        });

        static::deleted(function (ProductImage $productImage): void {
            Product::query()
                ->whereKey($productImage->product_id)
                ->update(['image' => null]);
        });
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'product_id', 'product_id');
    }

    /**
     * The photo's bytes.
     */
    public function contents(): string
    {
        return $this->data;
    }

    /**
     * Stored base64-encoded so every database can hold it as text; read and
     * written as the raw bytes.
     */
    protected function data(): Attribute
    {
        return Attribute::make(
            get: fn (string $value): string => base64_decode($value),
            set: fn (string $value): string => base64_encode($value),
        );
    }
}
