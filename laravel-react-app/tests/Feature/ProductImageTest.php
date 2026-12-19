<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class ProductImageTest extends TestCase
{
    use RefreshDatabase;

    public function test_an_uploaded_photo_is_stored_in_the_database_and_shown_on_the_front_page(): void
    {
        Storage::fake('public');
        $photo = UploadedFile::fake()->image('lamp.png', 40, 40);

        $this->actingAs(User::factory()->employee()->create())
            ->post(route('catalog.products.store'), [
                'category_id' => Category::factory()->create()->category_id,
                'product_name' => 'Smart Lamp',
                'price' => 999,
                'available_quantity' => 5,
                'reorder_level' => 2,
                'status' => Product::STATUS_ACTIVE,
                'image' => $photo,
            ])
            ->assertRedirect();

        $product = Product::where('product_name', 'Smart Lamp')->firstOrFail();

        $this->assertSame(sha1($photo->get()), $product->image);
        $this->assertSame($photo->get(), $product->productImage->contents());
        $this->assertSame(base64_encode($photo->get()), DB::table('product_images')->value('data'));
        Storage::disk('public')->assertDirectoryEmpty('/');

        $this->get(route('home'))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('featured.0.name', 'Smart Lamp')
                ->where('featured.0.imageUrl', $product->imageUrl())
            );

        $response = $this->get($product->imageUrl())
            ->assertOk()
            ->assertHeader('Content-Type', 'image/png');

        $this->assertSame($photo->get(), $response->getContent());
        $this->assertStringContainsString('private', $response->headers->get('Cache-Control'));
        $this->assertStringContainsString('immutable', $response->headers->get('Cache-Control'));
    }

    public function test_replacing_a_photo_gives_it_a_new_url(): void
    {
        $product = Product::factory()->create();
        ProductImage::factory()->create(['product_id' => $product->product_id]);
        $oldUrl = $product->refresh()->imageUrl();

        $this->actingAs(User::factory()->admin()->create())
            ->patch(route('catalog.products.update', $product), [
                'product_name' => $product->product_name,
                'price' => $product->price,
                'available_quantity' => $product->available_quantity,
                'reorder_level' => $product->reorder_level,
                'status' => $product->status,
                'image' => UploadedFile::fake()->image('new.jpg', 30, 30),
            ])
            ->assertRedirect();

        $this->assertDatabaseCount('product_images', 1);
        $this->assertSame('image/jpeg', $product->productImage()->first()->mime_type);
        $this->assertNotSame($oldUrl, $product->refresh()->imageUrl());

        $staleResponse = $this->get($oldUrl)->assertOk()->assertHeader('Content-Type', 'image/jpeg');
        $this->assertStringContainsString('no-cache', $staleResponse->headers->get('Cache-Control'));
    }

    public function test_a_browser_that_already_has_the_photo_gets_not_modified(): void
    {
        $product = ProductImage::factory()->create()->product;

        $this->get($product->imageUrl(), ['If-None-Match' => "\"{$product->image}\""])
            ->assertStatus(304);
    }

    public function test_a_product_without_a_photo_has_no_image_url(): void
    {
        $product = Product::factory()->create();

        $this->assertNull($product->toStorefrontArray()['imageUrl']);
        $this->get(route('products.image', $product))->assertNotFound();
    }

    public function test_deleting_a_photo_or_its_product_removes_it(): void
    {
        $productImage = ProductImage::factory()->create();
        $product = $productImage->product;

        $productImage->delete();
        $this->assertNull($product->refresh()->image);

        ProductImage::factory()->create(['product_id' => $product->product_id]);
        $product->delete();
        $this->assertDatabaseCount('product_images', 0);
    }

    public function test_photos_saved_on_the_public_disk_before_are_moved_into_the_database(): void
    {
        Storage::fake('public');
        $migration = require database_path('migrations/2026_12_19_103212_create_product_images_table.php');
        $migration->down();

        $photo = UploadedFile::fake()->image('mug.png', 20, 20)->get();
        Storage::disk('public')->put('products/mug.png', $photo);
        $withFile = Product::factory()->create(['image' => 'products/mug.png']);
        $withoutFile = Product::factory()->create(['image' => 'products/deleted.png']);

        $migration->up();

        $this->assertSame(sha1($photo), $withFile->refresh()->image);
        $this->assertSame($photo, $withFile->productImage->contents());
        $this->assertSame('image/png', $withFile->productImage->mime_type);
        $this->assertNull($withoutFile->refresh()->image);
    }
}
