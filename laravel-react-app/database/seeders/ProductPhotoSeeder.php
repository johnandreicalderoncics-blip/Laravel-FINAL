<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Database\Seeder;

class ProductPhotoSeeder extends Seeder
{
    /**
     * Photos for the sample products, from Wikimedia Commons. All are public
     * domain or CC0, so they can be used without credit; the source is kept
     * here for reference. Files are in database/seeders/product-photos.
     *
     * @var array<string, array{file: string, source: string}>
     */
    private const PHOTOS = [
        'Wireless Mouse' => ['file' => 'wireless-mouse.jpg', 'source' => 'https://commons.wikimedia.org/wiki/File:Mouse,_No_Tail.jpg'],
        'Bluetooth Earbuds' => ['file' => 'bluetooth-earbuds.jpg', 'source' => 'https://commons.wikimedia.org/wiki/File:Opera_TWS.jpg'],
        'Ceramic Coffee Mug' => ['file' => 'ceramic-coffee-mug.jpg', 'source' => 'https://commons.wikimedia.org/wiki/File:Droste_beker_foto5.JPG'],
        'Spiral Notebook A5' => ['file' => 'spiral-notebook-a5.jpg', 'source' => 'https://commons.wikimedia.org/wiki/File:Pen-writing-notes-studying.jpg'],
        'Gel Pen Set (10 pcs)' => ['file' => 'gel-pen-set.jpg', 'source' => 'https://commons.wikimedia.org/wiki/File:Pilot_Dr._Grip_Gel_Pen.JPG'],
        'Cotton T-Shirt (Plain White)' => ['file' => 'cotton-t-shirt.jpg', 'source' => 'https://commons.wikimedia.org/wiki/File:Czech_Wikiversity_promo_T-shirt_005.JPG'],
        'Canvas Tote Bag' => ['file' => 'canvas-tote-bag.jpg', 'source' => 'https://commons.wikimedia.org/wiki/File:Reusable_Bag_3.jpg'],
        'Baseball Cap' => ['file' => 'baseball-cap.jpg', 'source' => 'https://commons.wikimedia.org/wiki/File:FERIA_EXPO_VIVE_CALLAO_VERANO_2025_11.jpg'],
        'Mechanical Keyboard' => ['file' => 'mechanical-keyboard.jpg', 'source' => 'https://commons.wikimedia.org/wiki/File:Computer_Keyboard_Simultaneous_Keys_Above.jpg'],
        'USB-C Charging Cable 1m' => ['file' => 'usb-c-charging-cable.jpg', 'source' => 'https://commons.wikimedia.org/wiki/File:USB-C-connector-and-cable.png'],
        'Non-stick Frying Pan 24cm' => ['file' => 'non-stick-frying-pan.jpg', 'source' => 'https://commons.wikimedia.org/wiki/File:Splatter_guard_on_frying_pan.JPG'],
        'Desk Organizer' => ['file' => 'desk-organizer.jpg', 'source' => 'https://commons.wikimedia.org/wiki/File:USVI_IMG_5202_-_Minimalist_desk_with_colorful_pencils_in_a_cardboard_holder_a_cup_holding_pens_and_scissors_and_a_notebook_with_botanical_patterns_all_under_soft_light.jpg'],
    ];

    /**
     * Give each sample product its photo. Products that already have a
     * photo, such as one uploaded by an admin, are left alone. The checksum
     * is set here because DatabaseSeeder turns off the model events that
     * normally keep it in step.
     */
    public function run(): void
    {
        foreach (self::PHOTOS as $productName => $photo) {
            $product = Product::query()->where('product_name', $productName)->whereNull('image')->first();

            if ($product === null) {
                continue;
            }

            $contents = file_get_contents(__DIR__.'/product-photos/'.$photo['file']);

            ProductImage::updateOrCreate(
                ['product_id' => $product->product_id],
                ['mime_type' => 'image/jpeg', 'data' => $contents],
            );
            $product->forceFill(['image' => sha1($contents)])->saveQuietly();
        }
    }
}
