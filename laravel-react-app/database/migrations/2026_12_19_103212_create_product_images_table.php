<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;

return new class extends Migration
{
    /**
     * Product photos live in the database, because hosts such as Vercel and
     * Render have no disk that keeps uploaded files. One photo per product.
     * The photo is stored base64-encoded in a text column: PDO sends strings
     * to PostgreSQL as text, which can't hold the zero bytes every image has.
     * products.image now holds the photo's checksum, which the photo's URL
     * carries so browsers fetch a new photo as soon as it changes.
     * Photos uploaded earlier to the public disk are copied in.
     */
    public function up(): void
    {
        Schema::create('product_images', function (Blueprint $table) {
            $table->foreignId('product_id')->primary()->constrained('products', 'product_id')->cascadeOnDelete();
            $table->string('mime_type', 50);
            $table->longText('data');
            $table->timestamps();
        });

        $this->copyPhotosFromPublicDisk();
    }

    /**
     * Reverse the migrations. The photos are deleted with the table.
     */
    public function down(): void
    {
        Schema::dropIfExists('product_images');

        DB::table('products')->update(['image' => null]);
    }

    /**
     * Move photos that were saved as files on the public disk into the new
     * table. A path whose file no longer exists is cleared.
     */
    private function copyPhotosFromPublicDisk(): void
    {
        $disk = Storage::disk('public');

        DB::table('products')
            ->whereNotNull('image')
            ->lazyById(100, 'product_id')
            ->each(function (object $product) use ($disk): void {
                if (! $disk->exists($product->image)) {
                    DB::table('products')->where('product_id', $product->product_id)->update(['image' => null]);

                    return;
                }

                $contents = $disk->get($product->image);

                DB::table('product_images')->insert([
                    'product_id' => $product->product_id,
                    'mime_type' => $disk->mimeType($product->image) ?: 'application/octet-stream',
                    'data' => base64_encode($contents),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                DB::table('products')->where('product_id', $product->product_id)->update(['image' => sha1($contents)]);
            });
    }
};
