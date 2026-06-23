# Image Assets Guide

This folder is where you add real photos to replace the emoji placeholders.
**You do not need to add every file below right away** — any image that's
missing will automatically and silently fall back to its emoji placeholder,
so the site keeps working perfectly while you add real photos gradually.

## Folder structure

```
assets/images/
├── hero/
│   ├── hero-bride.jpg          ← Home page hero photo (right side)
│   ├── about-venue.jpg         ← About section, large image
│   ├── about-flowers.jpg       ← About section, top-right small image
│   └── about-celebration.jpg   ← About section, bottom-right small image
│
├── venues/            ← Banquet halls, gardens, heritage properties
│   ├── v001.jpg  v001-2.jpg  v001-3.jpg  v001-4.jpg  v001-5.jpg   (The Grand Palace Banquet)
│   └── v007.jpg  v007-2.jpg  v007-3.jpg  v007-4.jpg  v007-5.jpg   (Garden of Eden Venue)
│
├── hotels/            ← Hotels & resorts for stay/accommodation
│   └── v006.jpg  v006-2.jpg  v006-3.jpg  v006-4.jpg  v006-5.jpg   (Royal Orchid Hotel)
│
├── photographers/     ← Wedding photographers & videographers
│   ├── v002-1.jpg  v002-2.jpg  v002-3.jpg  v002-4.jpg  v002-5.jpg  v002-6.jpg (Moments by Arjun Photography)
│   └── v008-1.jpg  v008-2.jpg  v008-3.jpg  v008-4.jpg  v008-5.jpg  v008-6.jpg (Candid Tales Photography)
│
├── makeup/            ← Bridal makeup artists & stylists
│   └── v005-1.jpg  v005-2.jpg  v005-3.jpg  v005-4.jpg  v005-5.jpg  v005-6.jpg (Glamour Bridal Studio)
│
├── decorators/        ← Decor, floral & stage design studios
│   └── v004-1.jpg  v004-2.jpg  v004-3.jpg  v004-4.jpg  v004-5.jpg  v004-6.jpg (Dream Décor Studio)
│
├── caterers/          ← Catering services
│   ├── v003-1.jpg  v003-2.jpg  v003-3.jpg  v003-4.jpg  v003-5.jpg  v003-6.jpg (Spice Route Caterers)
│   └── v009-1.jpg  v009-2.jpg  v009-3.jpg  v009-4.jpg  v009-5.jpg  v009-6.jpg (Zaika Catering Services)
│
├── gallery/
│   └── g01.jpg ... g10.jpg     ← 10 photos for the Gallery page 
│
├── floral/            ← Optional supplementary floral/decor accent images
│   └── f01  f02  f03  f04                     (used for extra detail shots, not a separate vendor category —
│                          floral vendors are listed under "Decorators")
│
└── accessories/       ← Optional supplementary accessory/detail accent images
     └──a01  a02  a03  a04 (rings, invitations, favors — for decorative use in the gallery or about section, not a vendor category)


## How it works

- `v001.jpg` is the vendor's main card photo (shown on the Vendors listing page
  and as the first/large photo on the Vendor Details page).
- `v001-2.jpg` through `v001-5.jpg` are the 4 extra thumbnail photos shown in
  the Vendor Details gallery strip.
- Each vendor's images live inside the folder matching its category — this
  makes it easy to find and replace images by vendor type.
- Any image you don't add yet just shows the original emoji — nothing breaks.

## Recommended image specs

| Folder           | Recommended size      | Aspect ratio |
|-------------------|------------------------|--------------|
| hero/             | 800×1000px or larger   | Portrait     |
| venues/ hotels/ photographers/ makeup/ decorators/ caterers/ | 800×600px or larger | Landscape |
| gallery/          | 800×800px or larger    | Square-ish   |
| floral/ accessories/ | 600×600px or larger | Square-ish   |

Use `.jpg` for photos (smaller file size). Keep each file under ~300KB so
the site stays fast.
