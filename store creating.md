【基本信息】

<!DOCTYPE html>

<html lang="en"><head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0" name="viewport"/>
<title>Create Your Store</title>
<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<script id="tailwind-config">
        tailwind.config = {
          darkMode: "class",
          theme: {
            extend: {
              "colors": {
                      "on-secondary-fixed-variant": "#42474c",
                      "secondary-fixed-dim": "#c2c7cc",
                      "surface-bright": "#f9f9ff",
                      "primary-fixed": "#eaddff",
                      "on-background": "#121c2c",
                      "tertiary-container": "#c3ab29",
                      "on-primary-container": "#fffbff",
                      "on-secondary-container": "#5e6368",
                      "on-primary": "#ffffff",
                      "secondary-fixed": "#dee3e8",
                      "on-tertiary-fixed": "#211b00",
                      "outline-variant": "#ccc3d4",
                      "secondary": "#595f63",
                      "surface": "#f9f9ff",
                      "on-tertiary-container": "#4a3f00",
                      "on-primary-fixed-variant": "#7446cc",
                      "on-tertiary": "#ffffff",
                      "on-error": "#ffffff",
                      "surface-variant": "#d9e3f9",
                      "on-tertiary-fixed-variant": "#524600",
                      "surface-container-high": "#dee8ff",
                      "surface-tint": "#915ff2",
                      "on-primary-fixed": "#25005a",
                      "secondary-container": "#dbe0e5",
                      "surface-container": "#e7eeff",
                      "on-secondary": "#ffffff",
                      "surface-container-low": "#f0f3ff",
                      "inverse-primary": "#d2bbff",
                      "tertiary-fixed": "#fde25d",
                      "surface-container-highest": "#d9e3f9",
                      "error": "#ba1a1a",
                      "primary-fixed-dim": "#d2bbff",
                      "error-container": "#ffdad6",
                      "tertiary": "#6d5e00",
                      "surface-container-lowest": "#ffffff",
                      "tertiary-fixed-dim": "#e0c644",
                      "on-error-container": "#93000a",
                      "inverse-on-surface": "#ebf1ff",
                      "background": "#f9f9ff",
                      "on-surface-variant": "#4a4452",
                      "outline": "#7b7483",
                      "primary": "#A87BFF",
                      "surface-dim": "#d0daf0",
                      "on-secondary-fixed": "#171c20",
                      "inverse-surface": "#273141",
                      "primary-container": "#A87BFF",
                      "on-surface": "#121c2c"
              },
              "borderRadius": {
                      "DEFAULT": "0.25rem",
                      "lg": "0.5rem",
                      "xl": "0.75rem",
                      "full": "9999px"
              },
              "spacing": {
                      "sm": "8px",
                      "xl": "32px",
                      "xs": "4px",
                      "md": "16px",
                      "unit": "4px",
                      "container-padding": "32px",
                      "gutter": "24px",
                      "lg": "24px"
              },
              "fontFamily": {
                      "h3": ["Inter"],
                      "stat-val": ["Inter"],
                      "h1": ["Inter"],
                      "body-md": ["Inter"],
                      "h2": ["Inter"],
                      "body-lg": ["Inter"],
                      "label-sm": ["Inter"]
              },
              "fontSize": {
                      "h3": ["16px", {"lineHeight": "24px", "fontWeight": "600"}],
                      "stat-val": ["28px", {"lineHeight": "34px", "fontWeight": "700"}],
                      "h1": ["24px", {"lineHeight": "32px", "letterSpacing": "-0.02em", "fontWeight": "600"}],
                      "body-md": ["14px", {"lineHeight": "20px", "fontWeight": "400"}],
                      "h2": ["20px", {"lineHeight": "28px", "letterSpacing": "-0.01em", "fontWeight": "600"}],
                      "body-lg": ["16px", {"lineHeight": "24px", "fontWeight": "400"}],
                      "label-sm": ["12px", {"lineHeight": "16px", "letterSpacing": "0.05em", "fontWeight": "500"}]
              }
            }
          }
        }
    </script>
<style>
        .material-symbols-outlined {
            font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
        .icon-fill {
            font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
    </style>
</head>
<body class="bg-surface-container-low text-on-surface h-screen w-full flex overflow-hidden font-body-md text-body-md">
<!-- Main Content Canvas -->
<main class="flex-1 flex items-center justify-center p-lg md:p-container-padding overflow-y-auto">
<!-- Form Container Card -->
<div class="w-full max-w-3xl bg-surface-container-lowest rounded-xl shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.05)] border border-outline-variant/30 flex flex-col overflow-hidden relative z-10">
<!-- Decorative Top Edge -->
<div class="h-1 w-full bg-gradient-to-r from-primary to-inverse-primary" style="background: linear-gradient(to right, #A87BFF, #D2BBFF);"></div>
<div class="p-lg md:p-container-padding">
<!-- Header -->
<div class="mb-xl text-center">
<h1 class="font-h1 text-h1 text-on-surface mb-xs">Create Your Store</h1>
<p class="font-body-md text-body-md text-secondary">Set up your digital storefront to start selling.</p>
</div>
<!-- Multi-Step Progress Bar -->
<div class="mb-xl relative">
<div class="flex items-center justify-between relative z-10">
<!-- Step 1: Active -->
<div class="flex flex-col items-center gap-sm flex-1">
<div class="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-h3 text-h3 shadow-sm shadow-primary/20 bg-[#A87BFF]">1</div>
<span class="font-label-sm text-label-sm text-primary text-[#A87BFF]">Basic Info</span>
</div>
<!-- Connecting Line 1 -->
<div class="h-[2px] bg-outline-variant flex-1 mx-xs mb-md self-center transform -translate-y-3"></div>
<!-- Step 2: Inactive -->
<div class="flex flex-col items-center gap-sm flex-1">
<div class="w-8 h-8 rounded-full bg-surface-variant text-secondary flex items-center justify-center font-h3 text-h3 border border-outline-variant/50">2</div>
<span class="font-label-sm text-label-sm text-secondary">Store Appearance</span>
</div>
<!-- Connecting Line 2 -->
<div class="h-[2px] bg-outline-variant/50 flex-1 mx-xs mb-md self-center transform -translate-y-3"></div>
<!-- Step 3: Inactive -->
<div class="flex flex-col items-center gap-sm flex-1">
<div class="w-8 h-8 rounded-full bg-surface-variant text-secondary flex items-center justify-center font-h3 text-h3 border border-outline-variant/50">3</div>
<span class="font-label-sm text-label-sm text-secondary">Verification</span>
</div>
</div>
</div>
<!-- Section 1 Content: Basic Info Form -->
<form class="space-y-lg">
<div class="grid grid-cols-1 md:grid-cols-2 gap-lg">
<!-- Field: Store Name -->
<div class="space-y-xs">
<label class="block font-label-sm text-label-sm text-on-surface" for="storeName">Store Name *</label>
<input class="w-full bg-surface border border-outline-variant rounded-lg px-md py-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-secondary transition-colors h-[48px]" id="storeName" placeholder="e.g. Acme Supplies" type="text"/>
</div>
<!-- Field: Store Subdomain -->
<div class="space-y-xs">
<label class="block font-label-sm text-label-sm text-on-surface" for="storeSubdomain">Store Subdomain *</label>
<div class="flex w-full rounded-lg overflow-hidden border border-outline-variant focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-colors h-[48px]">
<input class="flex-1 bg-surface border-none px-md py-sm font-body-md text-body-md text-on-surface focus:ring-0 placeholder:text-secondary" id="storeSubdomain" placeholder="acmesupplies" type="text"/>
<span class="inline-flex items-center px-md bg-surface-variant text-secondary border-l border-outline-variant font-body-md text-body-md select-none">
                                    .epitome.shop
                                </span>
</div>
</div>
</div>
<!-- Field: Category Selection -->
<div class="space-y-xs">
<label class="block font-label-sm text-label-sm text-on-surface" for="storeCategory">Primary Category *</label>
<div class="relative">
<select class="w-full bg-surface border border-outline-variant rounded-lg px-md py-sm font-body-md text-body-md text-on-surface appearance-none focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors h-[48px] cursor-pointer" id="storeCategory">
<option disabled="" selected="" value="">Select a category</option>
<option value="electronics">Electronics &amp; Tech</option>
<option value="apparel">Apparel &amp; Fashion</option>
<option value="home">Home &amp; Garden</option>
<option value="digital">Digital Products</option>
<option value="other">Other</option>
</select>
<div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-md text-secondary">
<span class="material-symbols-outlined text-[20px]">expand_more</span>
</div>
</div>
</div>
<!-- Field: Store Description -->
<div class="space-y-xs">
<label class="flex justify-between font-label-sm text-label-sm text-on-surface" for="storeDescription">
<span>Store Description</span>
<span class="text-secondary font-normal">Optional</span>
</label>
<textarea class="w-full bg-surface border border-outline-variant rounded-lg px-md py-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-secondary transition-colors resize-none" id="storeDescription" placeholder="Briefly describe what you sell to help customers understand your business..." rows="4"></textarea>
</div>
</form>
<!-- Footer Actions -->
<div class="mt-xl pt-lg border-t border-outline-variant flex items-center justify-between">
<button class="flex items-center gap-xs font-body-md text-body-md text-secondary hover:text-primary transition-colors px-sm py-sm rounded-lg hover:bg-surface" type="button">
<span class="material-symbols-outlined text-[18px]">arrow_back</span>
                        Back
                    </button>
<button class="flex items-center gap-sm bg-primary hover:bg-surface-tint text-on-primary font-body-md text-body-md font-medium px-xl h-[48px] rounded-lg transition-colors shadow-sm bg-[#A87BFF] hover:bg-[#915ff2]" type="button">
                        Continue
                        <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
</button>
</div>
</div>
</div>
</main>
</body></html>

【商店外观】

<!DOCTYPE html>

<html class="light" lang="en"><head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0" name="viewport"/>
<title>Store Creator - Store Appearance</title>
<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com" rel="preconnect"/>
<link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/>
<script id="tailwind-config">
        tailwind.config = {
          darkMode: "class",
          theme: {
            extend: {
              "colors": {
                      "error": "#ba1a1a",
                      "surface-container-high": "#e2e7ff",
                      "tertiary-fixed-dim": "#c4c7c9",
                      "secondary-container": "#d0e1fb",
                      "inverse-primary": "#d3bbff",
                      "on-secondary-container": "#54647a",
                      "inverse-on-surface": "#eef0ff",
                      "surface-container-highest": "#dae2fd",
                      "primary-fixed-dim": "#d3bbff",
                      "on-tertiary-container": "#2a2e30",
                      "primary-fixed": "#ebddff",
                      "on-tertiary": "#ffffff",
                      "surface-container-low": "#f2f3ff",
                      "tertiary": "#5c5f61",
                      "on-primary-fixed": "#250059",
                      "on-primary-fixed-variant": "#5724aa",
                      "secondary-fixed": "#d3e4fe",
                      "outline": "#7b7484",
                      "secondary": "#505f76",
                      "on-tertiary-fixed-variant": "#444749",
                      "surface-dim": "#d2d9f4",
                      "on-secondary-fixed": "#0b1c30",
                      "on-secondary": "#ffffff",
                      "inverse-surface": "#283044",
                      "error-container": "#ffdad6",
                      "on-error-container": "#93000a",
                      "tertiary-fixed": "#e0e3e5",
                      "outline-variant": "#ccc3d5",
                      "surface-container-lowest": "#ffffff",
                      "on-primary": "#ffffff",
                      "surface-bright": "#faf8ff",
                      "secondary-fixed-dim": "#b7c8e1",
                      "on-surface": "#131b2e",
                      "on-background": "#131b2e",
                      "background": "#faf8ff",
                      "on-secondary-fixed-variant": "#38485d",
                      "surface-variant": "#dae2fd",
                      "primary-container": "#a87bff",
                      "surface": "#faf8ff",
                      "surface-container": "#eaedff",
                      "on-tertiary-fixed": "#191c1e",
                      "primary": "#7042c4",
                      "on-primary-container": "#3b0085",
                      "surface-tint": "#7042c4",
                      "tertiary-container": "#929597",
                      "on-error": "#ffffff",
                      "on-surface-variant": "#4a4453"
              },
              "borderRadius": {
                      "DEFAULT": "0.25rem",
                      "lg": "0.5rem",
                      "xl": "0.75rem",
                      "full": "9999px"
              },
              "spacing": {
                      "stack-lg": "24px",
                      "stack-sm": "8px",
                      "margin-page": "40px",
                      "gutter": "24px",
                      "stack-xs": "4px",
                      "container-max": "1440px",
                      "unit": "8px",
                      "stack-xl": "48px",
                      "stack-md": "16px",
                      "xs": "4px",
                      "sm": "8px",
                      "md": "16px",
                      "lg": "24px",
                      "xl": "32px",
                      "container-padding": "32px"
              },
              "fontFamily": {
                      "label-sm": [
                              "Inter"
                      ],
                      "h3": [
                              "Inter"
                      ],
                      "h4": [
                              "Inter"
                      ],
                      "h2": [
                              "Inter"
                      ],
                      "caption": [
                              "Inter"
                      ],
                      "body-sm": [
                              "Inter"
                      ],
                      "body-md": [
                              "Inter"
                      ],
                      "h1": [
                              "Inter"
                      ],
                      "body-lg": [
                              "Inter"
                      ],
                      "label-md": [
                              "Inter"
                      ]
              },
              "fontSize": {
                      "label-sm": [
                              "12px",
                              {
                                      "lineHeight": "1",
                                      "letterSpacing": "0.04em",
                                      "fontWeight": "500"
                              }
                      ],
                      "h3": [
                              "30px",
                              {
                                      "lineHeight": "1.3",
                                      "letterSpacing": "-0.01em",
                                      "fontWeight": "600"
                              }
                      ],
                      "h4": [
                              "24px",
                              {
                                      "lineHeight": "1.3",
                                      "letterSpacing": "-0.01em",
                                      "fontWeight": "600"
                              }
                      ],
                      "h2": [
                              "36px",
                              {
                                      "lineHeight": "1.2",
                                      "letterSpacing": "-0.02em",
                                      "fontWeight": "600"
                              }
                      ],
                      "caption": [
                              "12px",
                              {
                                      "lineHeight": "1.4",
                                      "letterSpacing": "0",
                                      "fontWeight": "400"
                              }
                      ],
                      "body-sm": [
                              "14px",
                              {
                                      "lineHeight": "1.5",
                                      "letterSpacing": "0",
                                      "fontWeight": "400"
                              }
                      ],
                      "body-md": [
                              "16px",
                              {
                                      "lineHeight": "1.5",
                                      "letterSpacing": "0",
                                      "fontWeight": "400"
                              }
                      ],
                      "h1": [
                              "48px",
                              {
                                      "lineHeight": "1.2",
                                      "letterSpacing": "-0.02em",
                                      "fontWeight": "700"
                              }
                      ],
                      "body-lg": [
                              "18px",
                              {
                                      "lineHeight": "1.6",
                                      "letterSpacing": "0",
                                      "fontWeight": "400"
                              }
                      ],
                      "label-md": [
                              "14px",
                              {
                                      "lineHeight": "1",
                                      "letterSpacing": "0.02em",
                                      "fontWeight": "600"
                              }
                      ]
              }
            },
          }
        }
      </script>
<style>
        .shadow-soft {
            box-shadow: 0 4px 20px -2px rgba(0,0,0,0.05);
        }
      </style>
</head>
<body class="bg-surface-container-low text-on-surface min-h-screen w-full flex font-body-md">
<!-- Main Content Canvas -->
<main class="flex-1 flex justify-center p-gutter md:p-margin-page">
<div class="w-full max-w-3xl my-auto bg-surface-container-lowest rounded-xl shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.05)] border border-outline-variant/30 flex flex-col relative z-10 overflow-hidden">
<!-- Decorative Top Line -->
<div class="h-1 w-full" style="background: linear-gradient(to right, #A87BFF, #D2BBFF);"></div>
<div class="p-lg md:p-container-padding">
<!-- Header -->
<div class="mb-xl text-center">
<h1 class="font-h2 text-h2 text-on-surface mb-stack-xs">Store Appearance</h1>
<p class="font-body-md text-body-md text-secondary">Define how your store looks and feels to your customers.</p>
</div>
<!-- Progress Indicator -->
<div class="mb-xl relative">
<div class="flex items-center justify-between relative z-10">
<!-- Step 1: Completed -->
<div class="flex flex-col items-center gap-stack-sm flex-1">
<div class="w-8 h-8 rounded-full bg-[#A87BFF] text-white flex items-center justify-center shadow-sm shadow-[#A87BFF]/20">
<span class="material-symbols-outlined text-[16px]" data-icon="check">check</span>
</div>
<span class="font-label-sm text-label-sm text-[#A87BFF]">Basic Info</span>
</div>
<!-- Connecting Line 1 -->
<div class="h-[2px] bg-outline-variant flex-1 mx-xs mb-md self-center transform -translate-y-3"></div>
<!-- Step 2: Active -->
<div class="flex flex-col items-center gap-stack-sm flex-1">
<div class="w-8 h-8 rounded-full bg-[#A87BFF] text-white flex items-center justify-center font-label-md shadow-sm shadow-[#A87BFF]/20">
                            2
                        </div>
<span class="font-label-sm text-label-sm text-on-surface font-semibold">Store Appearance</span>
</div>
<!-- Connecting Line 2 -->
<div class="h-[2px] bg-outline-variant/50 flex-1 mx-xs mb-md self-center transform -translate-y-3"></div>
<!-- Step 3: Pending -->
<div class="flex flex-col items-center gap-stack-sm flex-1">
<div class="w-8 h-8 rounded-full bg-surface-variant text-secondary flex items-center justify-center font-label-md border border-outline-variant/50">
                            3
                        </div>
<span class="font-label-sm text-label-sm text-secondary">Verification</span>
</div>
</div>
</div>
<!-- Form Area -->
<div class="space-y-stack-xl">
<!-- Store Logo -->
<div class="space-y-stack-sm">
<label class="block font-label-md text-label-md text-on-surface">Store Logo</label>
<p class="font-caption text-caption text-secondary">Upload a high-resolution logo (PNG or SVG recommended).</p>
<div class="border-2 border-dashed border-outline-variant rounded-lg p-stack-lg flex flex-col items-center justify-center gap-stack-md bg-surface-bright hover:bg-surface-container transition-colors cursor-pointer group">
<div class="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-primary-container group-hover:bg-[#A87BFF] group-hover:text-white transition-colors">
<span class="material-symbols-outlined text-[24px]" data-icon="cloud_upload">cloud_upload</span>
</div>
<div class="text-center">
<p class="font-body-md text-body-md text-on-surface"><span class="text-[#A87BFF] font-medium">Click to upload</span> or drag and drop</p>
<p class="font-caption text-caption text-secondary mt-1">SVG, PNG, JPG or GIF (max. 800x400px)</p>
</div>
</div>
</div>
<!-- Brand Color -->
<div class="space-y-stack-sm">
<label class="block font-label-md text-label-md text-on-surface">Brand Color</label>
<p class="font-caption text-caption text-secondary">This color will be used for buttons, links, and accents.</p>
<div class="flex gap-4 items-center flex-wrap">
<button class="w-10 h-10 rounded-full bg-[#111827] ring-2 ring-offset-2 ring-[#111827] flex items-center justify-center">
<span class="material-symbols-outlined text-white text-[16px]" data-icon="check">check</span>
</button>
<button class="w-10 h-10 rounded-full bg-[#3B82F6] hover:ring-2 ring-offset-2 ring-[#3B82F6] transition-all"></button>
<button class="w-10 h-10 rounded-full bg-[#10B981] hover:ring-2 ring-offset-2 ring-[#10B981] transition-all"></button>
<button class="w-10 h-10 rounded-full bg-[#A87BFF] hover:ring-2 ring-offset-2 ring-[#A87BFF] transition-all"></button>
<button class="w-10 h-10 rounded-full bg-[#EF4444] hover:ring-2 ring-offset-2 ring-[#EF4444] transition-all"></button>
<button class="w-10 h-10 rounded-full bg-[#F59E0B] hover:ring-2 ring-offset-2 ring-[#F59E0B] transition-all"></button>
<div class="h-8 w-[1px] bg-outline-variant mx-2"></div>
<div class="flex items-center gap-2 border border-outline-variant rounded-lg px-3 py-2 bg-white">
<div class="w-6 h-6 rounded bg-[#111827] border border-outline-variant"></div>
<span class="font-body-sm text-body-sm text-on-surface uppercase">#111827</span>
</div>
</div>
</div>
<!-- Store Theme -->
<div class="space-y-stack-sm">
<label class="block font-label-md text-label-md text-on-surface">Store Theme</label>
<p class="font-caption text-caption text-secondary">Choose a starting layout for your storefront.</p>
<div class="grid grid-cols-1 sm:grid-cols-3 gap-stack-md">
<!-- Theme 1 -->
<div class="relative cursor-pointer group">
<div class="border-2 border-[#111827] rounded-lg overflow-hidden aspect-[3/4] relative">
<div class="absolute inset-0 bg-surface-container-high opacity-20"></div>
<div class="p-4 flex flex-col gap-2 h-full">
<div class="h-4 w-1/2 bg-outline-variant rounded"></div>
<div class="h-24 w-full bg-outline-variant rounded mt-2"></div>
<div class="flex gap-2 mt-auto">
<div class="h-16 w-1/2 bg-outline-variant rounded"></div>
<div class="h-16 w-1/2 bg-outline-variant rounded"></div>
</div>
</div>
<div class="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#111827] flex items-center justify-center text-white">
<span class="material-symbols-outlined text-[14px]" data-icon="check">check</span>
</div>
</div>
<div class="mt-2 text-center">
<span class="font-label-md text-label-md text-on-surface block">Modern Minimal</span>
</div>
</div>
<!-- Theme 2 -->
<div class="relative cursor-pointer group">
<div class="border border-outline-variant hover:border-outline rounded-lg overflow-hidden aspect-[3/4] transition-colors">
<div class="p-4 flex flex-col gap-2 h-full">
<div class="h-32 w-full bg-surface-container rounded mb-2"></div>
<div class="h-4 w-3/4 bg-surface-container rounded"></div>
<div class="h-4 w-1/2 bg-surface-container rounded"></div>
</div>
</div>
<div class="mt-2 text-center">
<span class="font-label-md text-label-md text-secondary block group-hover:text-on-surface transition-colors">Bold Editorial</span>
</div>
</div>
<!-- Theme 3 -->
<div class="relative cursor-pointer group">
<div class="border border-outline-variant hover:border-outline rounded-lg overflow-hidden aspect-[3/4] transition-colors">
<div class="p-4 flex flex-col gap-2 h-full">
<div class="flex justify-between items-center mb-2">
<div class="h-4 w-8 bg-surface-container rounded"></div>
<div class="h-4 w-8 bg-surface-container rounded"></div>
</div>
<div class="grid grid-cols-2 gap-2 flex-grow">
<div class="bg-surface-container rounded"></div>
<div class="bg-surface-container rounded"></div>
<div class="bg-surface-container rounded"></div>
<div class="bg-surface-container rounded"></div>
</div>
</div>
</div>
<div class="mt-2 text-center">
<span class="font-label-md text-label-md text-secondary block group-hover:text-on-surface transition-colors">Grid Commerce</span>
</div>
</div>
</div>
</div>
</div>
<!-- Actions -->
<div class="mt-xl pt-lg border-t border-outline-variant flex justify-between items-center">
<button class="font-label-md text-label-md text-secondary hover:text-on-surface transition-colors flex items-center gap-2">
<span class="material-symbols-outlined text-[18px]" data-icon="arrow_back">arrow_back</span>
                        Back
                    </button>
<button class="bg-[#A87BFF] hover:bg-[#915ff2] text-white font-label-md text-label-md px-6 py-3 rounded-lg shadow-sm transition-colors flex items-center gap-2 h-[48px]">
                        Continue
                        <span class="material-symbols-outlined text-[18px]" data-icon="arrow_forward">arrow_forward</span>
</button>
</div>
</div>
</div>
</main>
</body></html>

【认证】

<!DOCTYPE html>

<html lang="en"><head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0" name="viewport"/>
<title>Store Verification</title>
<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<script id="tailwind-config">
        tailwind.config = {
            darkMode: "class",
            theme: {
                extend: {
                    "colors": {
                        "secondary-container": "#d0e1fb",
                        "tertiary-container": "#929597",
                        "surface": "#faf8ff",
                        "on-error": "#ffffff",
                        "background": "#faf8ff",
                        "on-secondary-fixed-variant": "#38485d",
                        "inverse-primary": "#d3bbff",
                        "tertiary-fixed-dim": "#c4c7c9",
                        "on-background": "#131b2e",
                        "surface-container-low": "#f2f3ff",
                        "surface-container-lowest": "#ffffff",
                        "primary-fixed": "#ebddff",
                        "on-tertiary-fixed-variant": "#444749",
                        "surface-container-highest": "#dae2fd",
                        "on-secondary-fixed": "#0b1c30",
                        "on-primary-fixed-variant": "#5724aa",
                        "surface-tint": "#7042c4",
                        "secondary-fixed": "#d3e4fe",
                        "surface-container-high": "#e2e7ff",
                        "on-tertiary-container": "#2a2e30",
                        "on-secondary": "#ffffff",
                        "surface-dim": "#d2d9f4",
                        "surface-variant": "#dae2fd",
                        "primary-fixed-dim": "#d3bbff",
                        "on-primary-container": "#3b0085",
                        "secondary": "#505f76",
                        "on-primary": "#ffffff",
                        "error": "#ba1a1a",
                        "on-surface-variant": "#4a4453",
                        "tertiary": "#5c5f61",
                        "surface-bright": "#faf8ff",
                        "on-surface": "#131b2e",
                        "outline-variant": "#ccc3d5",
                        "on-tertiary-fixed": "#191c1e",
                        "on-error-container": "#93000a",
                        "tertiary-fixed": "#e0e3e5",
                        "primary": "#7042c4",
                        "secondary-fixed-dim": "#b7c8e1",
                        "on-primary-fixed": "#250059",
                        "on-tertiary": "#ffffff",
                        "inverse-on-surface": "#eef0ff",
                        "error-container": "#ffdad6",
                        "surface-container": "#eaedff",
                        "primary-container": "#a87bff",
                        "inverse-surface": "#283044",
                        "outline": "#7b7484",
                        "on-secondary-container": "#54647a"
                    },
                    "borderRadius": {
                        "DEFAULT": "0.25rem",
                        "lg": "0.5rem",
                        "xl": "0.75rem",
                        "full": "9999px"
                    },
                    "spacing": {
                        "stack-md": "16px",
                        "stack-lg": "24px",
                        "gutter": "24px",
                        "stack-sm": "8px",
                        "unit": "8px",
                        "margin-page": "40px",
                        "stack-xl": "48px",
                        "stack-xs": "4px",
                        "container-max": "1440px",
                        "xs": "4px",
                        "sm": "8px",
                        "md": "16px",
                        "lg": "24px",
                        "xl": "32px",
                        "container-padding": "32px"
                    },
                    "fontFamily": {
                        "label-sm": ["Inter"],
                        "h4": ["Inter"],
                        "body-sm": ["Inter"],
                        "body-md": ["Inter"],
                        "h1": ["Inter"],
                        "h2": ["Inter"],
                        "label-md": ["Inter"],
                        "body-lg": ["Inter"],
                        "h3": ["Inter"],
                        "caption": ["Inter"]
                    },
                    "fontSize": {
                        "label-sm": ["12px", { "lineHeight": "1", "letterSpacing": "0.04em", "fontWeight": "500" }],
                        "h4": ["24px", { "lineHeight": "1.3", "letterSpacing": "-0.01em", "fontWeight": "600" }],
                        "body-sm": ["14px", { "lineHeight": "1.5", "letterSpacing": "0", "fontWeight": "400" }],
                        "body-md": ["16px", { "lineHeight": "1.5", "letterSpacing": "0", "fontWeight": "400" }],
                        "h1": ["48px", { "lineHeight": "1.2", "letterSpacing": "-0.02em", "fontWeight": "700" }],
                        "h2": ["36px", { "lineHeight": "1.2", "letterSpacing": "-0.02em", "fontWeight": "600" }],
                        "label-md": ["14px", { "lineHeight": "1", "letterSpacing": "0.02em", "fontWeight": "600" }],
                        "body-lg": ["18px", { "lineHeight": "1.6", "letterSpacing": "0", "fontWeight": "400" }],
                        "h3": ["30px", { "lineHeight": "1.3", "letterSpacing": "-0.01em", "fontWeight": "600" }],
                        "caption": ["12px", { "lineHeight": "1.4", "letterSpacing": "0", "fontWeight": "400" }]
                    }
                }
            }
        }
    </script>
<style>
        .material-symbols-outlined {
            font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
    </style>
</head>
<body class="bg-surface-container-low text-on-surface min-h-screen w-full flex font-body-md">
<!-- Main Content Canvas -->
<main class="flex-1 flex justify-center p-gutter md:p-margin-page">
<div class="w-full max-w-3xl my-auto bg-surface-container-lowest rounded-xl shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.05)] border border-outline-variant/30 flex flex-col relative z-10 overflow-hidden">
<!-- Decorative Top Line -->
<div class="h-1 w-full" style="background: linear-gradient(to right, #A87BFF, #D2BBFF);"></div>
<div class="p-lg md:p-container-padding">
<!-- Header -->
<div class="mb-xl text-center">
<h1 class="font-h2 text-h2 text-on-surface mb-stack-xs">Store Verification</h1>
<p class="font-body-md text-body-md text-secondary">Verify your identity or business license to start selling.</p>
</div>
<!-- Progress Indicator -->
<div class="mb-xl relative">
<div class="flex items-center justify-between relative z-10">
<!-- Step 1: Completed -->
<div class="flex flex-col items-center gap-stack-sm flex-1">
<div class="w-8 h-8 rounded-full bg-[#A87BFF] text-white flex items-center justify-center shadow-sm shadow-[#A87BFF]/20">
<span class="material-symbols-outlined text-[16px]" data-icon="check">check</span>
</div>
<span class="font-label-sm text-label-sm text-[#A87BFF]">Basic Info</span>
</div>
<!-- Connecting Line 1 -->
<div class="h-[2px] bg-outline-variant flex-1 mx-xs mb-md self-center transform -translate-y-3"></div>
<!-- Step 2: Completed -->
<div class="flex flex-col items-center gap-stack-sm flex-1">
<div class="w-8 h-8 rounded-full bg-[#A87BFF] text-white flex items-center justify-center shadow-sm shadow-[#A87BFF]/20">
<span class="material-symbols-outlined text-[16px]" data-icon="check">check</span>
</div>
<span class="font-label-sm text-label-sm text-[#A87BFF]">Store Appearance</span>
</div>
<!-- Connecting Line 2 -->
<div class="h-[2px] bg-outline-variant flex-1 mx-xs mb-md self-center transform -translate-y-3"></div>
<!-- Step 3: Active -->
<div class="flex flex-col items-center gap-stack-sm flex-1">
<div class="w-8 h-8 rounded-full bg-[#A87BFF] text-white flex items-center justify-center font-label-md shadow-sm shadow-[#A87BFF]/20">
                            3
                        </div>
<span class="font-label-sm text-label-sm text-on-surface font-semibold">Verification</span>
</div>
</div>
</div>
<!-- Form Area -->
<div class="space-y-stack-xl">
<div class="space-y-stack-sm">
<label class="block font-label-md text-label-md text-on-surface">Business License / ID Verification</label>
<div class="border-2 border-dashed border-outline-variant rounded-lg p-stack-lg flex flex-col items-center justify-center gap-stack-md bg-surface-bright hover:bg-surface-container transition-colors cursor-pointer group">
<div class="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-[#A87BFF] group-hover:bg-[#A87BFF] group-hover:text-white transition-colors">
<span class="material-symbols-outlined text-[24px]" data-icon="upload_file">upload_file</span>
</div>
<div class="text-center">
<p class="font-body-md text-body-md text-on-surface"><span class="text-[#A87BFF] font-medium">Click to upload</span> or drag and drop</p>
<p class="font-caption text-caption text-secondary mt-1">SVG, PNG, JPG or PDF (max. 10MB)</p>
</div>
</div>
<p class="font-caption text-caption text-secondary text-center px-gutter flex items-center justify-center gap-2 mt-4">
<span class="material-symbols-outlined text-[14px]">lock</span>
    Your data is securely encrypted and used solely for identity verification according to our Privacy Policy.
</p>
</div>
</div>
<!-- Actions -->
<div class="mt-xl pt-lg border-t border-outline-variant flex justify-between items-center">
<button class="font-label-md text-label-md text-secondary hover:text-on-surface transition-colors flex items-center gap-2">
<span class="material-symbols-outlined text-[18px]" data-icon="arrow_back">arrow_back</span>
                        Back
                    </button>
<button class="bg-[#A87BFF] hover:bg-[#915ff2] text-white font-label-md text-label-md px-6 py-3 rounded-lg shadow-sm transition-colors flex items-center gap-2 h-[48px]">
                        Submit for Review
                        <span class="material-symbols-outlined text-[18px]" data-icon="send">send</span>
</button>
</div>
</div>
</div>
</main>
</body></html>