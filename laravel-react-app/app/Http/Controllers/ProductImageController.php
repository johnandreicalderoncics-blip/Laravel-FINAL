<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class ProductImageController extends Controller
{
    /**
     * How long a browser may keep a photo whose URL names its checksum.
     */
    private const ONE_YEAR_IN_SECONDS = 31536000;

    /**
     * Send a product's photo from the database. Product::imageUrl() puts the
     * photo's checksum in the URL, so a browser may keep that URL for a year:
     * a new photo gets a new URL. The response is private because the web
     * middleware also sends the session cookie, which a shared cache must
     * never hand to someone else.
     */
    public function show(Request $request, Product $product): Response
    {
        $productImage = $product->productImage()->first();

        abort_if($productImage === null, 404);

        $response = response($productImage->contents(), 200, [
            'Content-Type' => $productImage->mime_type,
            'Cache-Control' => $request->query('v') === $product->image
                ? 'private, max-age='.self::ONE_YEAR_IN_SECONDS.', immutable'
                : 'private, no-cache',
        ]);

        $response->setEtag($product->image);
        $response->isNotModified($request);

        return $response;
    }
}
