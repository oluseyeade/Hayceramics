/* ==========================================================================
   HAYCERAMICS — Enriched Product Catalogue Data (Demonstration Content)
   All prices, carton coverage figures, stock levels and SKUs below are
   realistic demonstration specifications clearly distinguished from
   confirmed commercial business data.
   ========================================================================== */

window.HAY_DATA = (function () {
  const collections = [
    {
      id: 'marble-effect',
      name: 'Marble Effect',
      tag: 'Collection 01',
      count: '14 Surfaces',
      description: 'Luminous Calacatta, Nero Marquina and warm veined architectural slabs engineered for seamless bookmatched interiors.',
      image: 'static/images/lounge-calacatta-bar.webp'
    },
    {
      id: 'stone-effect',
      name: 'Stone Effect',
      tag: 'Collection 02',
      count: '11 Surfaces',
      description: 'Mediterranean travertine and honed Spanish limestone textures with refined mineral depth and tactile continuity.',
      image: 'static/images/collection-stone-effect.jpg'
    },
    {
      id: 'concrete-effect',
      name: 'Concrete Effect',
      tag: 'Collection 03',
      count: '9 Surfaces',
      description: 'Architectural micro-cement and monolithic matte porcelain surfaces tailored for minimalist living spaces and kitchens.',
      image: 'static/images/kitchen-minimal-stone.webp'
    },
    {
      id: 'wood-effect',
      name: 'Wood Effect',
      tag: 'Collection 04',
      count: '8 Surfaces',
      description: 'Smoked oak and natural Mediterranean timber aesthetics combining organic grain warmth with porcelain durability.',
      image: 'static/images/collection-wood-effect.jpg'
    },
    {
      id: 'metallic-finishes',
      name: 'Metallic Finishes',
      tag: 'Collection 05',
      count: '6 Surfaces',
      description: 'Brushed bronze, oxidised iron and architectural dark metallic slabs designed for sculptural feature walls.',
      image: 'static/images/collection-metallic-effect.jpg'
    },
    {
      id: 'contemporary-surfaces',
      name: 'Contemporary Surfaces',
      tag: 'Collection 06',
      count: '10 Surfaces',
      description: 'Fluted ceramic reliefs, refined micro-terrazzo and quiet monochromatic finishes for serene contemporary architecture.',
      image: 'static/images/collection-contemporary-surfaces.jpg'
    }
  ];

  const products = [
    {
      sku: 'HC-MB-101',
      name: 'Calacatta Oro Imperiale',
      collection: 'marble-effect',
      collectionLabel: 'Marble Effect',
      finish: 'Polished',
      colour: 'Off-White & Gold',
      colourGroup: 'Ivory / White',
      design: 'Bookmatched Gold Veining',
      dimensions: '120 × 278 cm',
      tileLengthCm: 120,
      tileWidthCm: 278,
      thickness: '6 mm / 12 mm',
      material: 'Rectified Full-Body Porcelain Stoneware',
      applications: ['Living Rooms', 'Kitchens', 'Bathrooms', 'Commercial'],
      pricePerSqm: 75000,
      cartonCoverage: 3.34,
      tilesPerCarton: 1,
      stockStatus: 'In Stock (Demo)',
      stockCartons: 142,
      technicalSpecs: {
        waterAbsorption: '< 0.5% (ISO 10545-3)',
        slipResistance: 'R9 (Dry Interior)',
        edgeFinish: 'Laser Rectified',
        frostResistance: 'Frost Proof',
        peiRating: 'PEI IV — Heavy Residential / Light Commercial',
        variation: 'V3 Moderate Architectural Variation'
      },
      canvasTexture: {
        base: '#F5F2EB',
        secondary: '#E7DFD1',
        vein: '#B99A5D',
        veinSecondary: 'rgba(133, 129, 122, 0.35)',
        style: 'marble',
        gloss: 0.28
      },
      featured: true,
      image: 'static/images/lounge-calacatta-bar.webp',
      gallery: [
        'static/images/lounge-calacatta-bar.webp',
        'static/images/living-calacatta-floor.jpg',
        'static/images/kitchen-marble-island.jpg'
      ],
      description: 'Warm ivory porcelain slab crossed by fluid golden-amber veining, calibrated for continuous bookmatched walls, luxury living floors and statement kitchen islands.'
    },
    {
      sku: 'HC-ST-204',
      name: 'Travertino Almería Sand',
      collection: 'stone-effect',
      collectionLabel: 'Stone Effect',
      finish: 'Honed Matte',
      colour: 'Warm Sand',
      colourGroup: 'Beige / Sand',
      design: 'Vein-Cut Travertine',
      dimensions: '120 × 120 cm',
      tileLengthCm: 120,
      tileWidthCm: 120,
      thickness: '9 mm',
      material: 'Rectified Porcelain Stoneware',
      applications: ['Living Rooms', 'Bathrooms', 'Dining Areas', 'Outdoor'],
      pricePerSqm: 48500,
      cartonCoverage: 2.88,
      tilesPerCarton: 2,
      stockStatus: 'In Stock (Demo)',
      stockCartons: 218,
      technicalSpecs: {
        waterAbsorption: '< 0.5% (ISO 10545-3)',
        slipResistance: 'R10 (Matte Architectural)',
        edgeFinish: 'Laser Rectified',
        frostResistance: 'Frost Proof',
        peiRating: 'PEI IV — Residential & Commercial',
        variation: 'V2 Subtle Natural Tone'
      },
      canvasTexture: {
        base: '#DCD0BC',
        secondary: '#CBBBA2',
        vein: '#B5A388',
        veinSecondary: 'rgba(148, 119, 68, 0.22)',
        style: 'travertine',
        gloss: 0.08
      },
      featured: true,
      image: 'static/images/collection-stone-effect.jpg',
      gallery: [
        'static/images/collection-stone-effect.jpg',
        'static/images/kitchen-minimal-stone.webp'
      ],
      description: 'Inspired by sunlit Mediterranean limestone quarries, featuring soft linear sedimentary strata and a velvet-honed mineral touch for calm architectural interiors.'
    },
    {
      sku: 'HC-CN-302',
      name: 'Cemento Grafito Monolith',
      collection: 'concrete-effect',
      collectionLabel: 'Concrete Effect',
      finish: 'Matte Silk',
      colour: 'Charcoal Grey',
      colourGroup: 'Grey / Charcoal',
      design: 'Trowelled Micro-Cement',
      dimensions: '120 × 120 cm',
      tileLengthCm: 120,
      tileWidthCm: 120,
      thickness: '10 mm',
      material: 'Large-Format Architectural Porcelain',
      applications: ['Kitchens', 'Living Rooms', 'Commercial', 'Offices'],
      pricePerSqm: 52000,
      cartonCoverage: 2.88,
      tilesPerCarton: 2,
      stockStatus: 'In Stock (Demo)',
      stockCartons: 164,
      technicalSpecs: {
        waterAbsorption: '< 0.5% (ISO 10545-3)',
        slipResistance: 'R10 (Anti-Slip Silk)',
        edgeFinish: 'Laser Rectified',
        frostResistance: 'Frost Proof',
        peiRating: 'PEI V — High-Traffic Commercial',
        variation: 'V2 Controlled Clouding'
      },
      canvasTexture: {
        base: '#5C5D57',
        secondary: '#4C4D48',
        vein: '#72736C',
        veinSecondary: 'rgba(25, 25, 25, 0.22)',
        style: 'concrete',
        gloss: 0.06
      },
      featured: true,
      image: 'static/images/kitchen-minimal-stone.webp',
      gallery: [
        'static/images/kitchen-minimal-stone.webp',
        'static/images/kitchen-noir-counter.jpg'
      ],
      description: 'Subtle trowelled concrete aesthetic in deep architectural graphite, engineered for monolithic kitchen blocks, gallery floors and modern workspaces.'
    },
    {
      sku: 'HC-MT-501',
      name: 'Bronce Oxidado Atelier',
      collection: 'metallic-finishes',
      collectionLabel: 'Metallic Finishes',
      finish: 'Brushed Satin',
      colour: 'Dark Bronze',
      colourGroup: 'Bronze / Dark',
      design: 'Patina Metallic Brushed',
      dimensions: '120 × 278 cm',
      tileLengthCm: 120,
      tileWidthCm: 278,
      thickness: '6 mm',
      material: 'Metallic-Glaze Porcelain Slab',
      applications: ['Living Rooms', 'Commercial', 'Offices', 'Dining Areas'],
      pricePerSqm: 95000,
      cartonCoverage: 3.34,
      tilesPerCarton: 1,
      stockStatus: 'Limited Stock (Demo)',
      stockCartons: 36,
      technicalSpecs: {
        waterAbsorption: '< 0.5% (ISO 10545-3)',
        slipResistance: 'R9 (Feature Wall / Light Floor)',
        edgeFinish: 'Laser Rectified',
        frostResistance: 'Frost Proof',
        peiRating: 'PEI III — Feature Walls & Lounges',
        variation: 'V3 Expressive Metallic Patina'
      },
      canvasTexture: {
        base: '#4A3F32',
        secondary: '#2E2720',
        vein: '#9E8150',
        veinSecondary: 'rgba(185, 154, 93, 0.35)',
        style: 'metallic',
        gloss: 0.22
      },
      featured: true,
      image: 'static/images/collection-metallic-effect.jpg',
      gallery: [
        'static/images/collection-metallic-effect.jpg',
        'static/images/lobby-dark-marble.jpg'
      ],
      description: 'Patina-rich bronze and charcoal metallic surface that catches ambient architectural lighting with understated contemporary luxury.'
    },
    {
      sku: 'HC-WD-405',
      name: 'Roble Ahumado Valencia',
      collection: 'wood-effect',
      collectionLabel: 'Wood Effect',
      finish: 'Natural Matte',
      colour: 'Smoked Oak',
      colourGroup: 'Wood / Warm Brown',
      design: 'Linear Timber Grain',
      dimensions: '25 × 150 cm',
      tileLengthCm: 150,
      tileWidthCm: 25,
      thickness: '9 mm',
      material: 'Rectified Wood-Look Porcelain',
      applications: ['Bedrooms', 'Living Rooms', 'Dining Areas', 'Outdoor'],
      pricePerSqm: 42000,
      cartonCoverage: 1.5,
      tilesPerCarton: 4,
      stockStatus: 'In Stock (Demo)',
      stockCartons: 310,
      technicalSpecs: {
        waterAbsorption: '< 0.5% (ISO 10545-3)',
        slipResistance: 'R10 (Natural Grain)',
        edgeFinish: 'Laser Rectified',
        frostResistance: 'Frost Proof',
        peiRating: 'PEI IV — Heavy Residential',
        variation: 'V3 Organic Plank Variation'
      },
      canvasTexture: {
        base: '#9B7B5C',
        secondary: '#816246',
        vein: '#674C34',
        veinSecondary: 'rgba(218, 193, 162, 0.25)',
        style: 'wood',
        gloss: 0.07
      },
      featured: false,
      image: 'static/images/collection-wood-effect.jpg',
      gallery: ['static/images/collection-wood-effect.jpg'],
      description: 'Refined smoked oak porcelain planks delivering natural European timber grain with effortless moisture, scratch and underfloor heating compatibility.'
    },
    {
      sku: 'HC-CS-601',
      name: 'Canaleta Crema Fluted',
      collection: 'contemporary-surfaces',
      collectionLabel: 'Contemporary Surfaces',
      finish: 'Structured Matte',
      colour: 'Warm Ivory',
      colourGroup: 'Ivory / White',
      design: 'Architectural Fluted Relief',
      dimensions: '60 × 120 cm',
      tileLengthCm: 60,
      tileWidthCm: 120,
      thickness: '10 mm',
      material: 'Sculpted Architectural Ceramic',
      applications: ['Bathrooms', 'Bedrooms', 'Commercial', 'Offices'],
      pricePerSqm: 56000,
      cartonCoverage: 1.44,
      tilesPerCarton: 2,
      stockStatus: 'In Stock (Demo)',
      stockCartons: 125,
      technicalSpecs: {
        waterAbsorption: '< 0.5% (ISO 10545-3)',
        slipResistance: 'Wall Cladding Relief',
        edgeFinish: 'Laser Rectified',
        frostResistance: 'Interior / Covered Exterior',
        peiRating: 'Wall Spec — Architectural Cladding',
        variation: 'V1 Uniform Monochromatic'
      },
      canvasTexture: {
        base: '#EBE5D9',
        secondary: '#DDD4C4',
        vein: '#C7BCAA',
        veinSecondary: 'rgba(133, 129, 122, 0.2)',
        style: 'fluted',
        gloss: 0.1
      },
      featured: false,
      image: 'static/images/collection-contemporary-surfaces.jpg',
      gallery: ['static/images/collection-contemporary-surfaces.jpg'],
      description: 'Precision fluted vertical wall ceramic paired with quiet off-white micro-terrazzo planes for tranquil spa-grade sanctuaries and minimalist reception walls.'
    },
    {
      sku: 'HC-MB-108',
      name: 'Nero Marquina Aura',
      collection: 'marble-effect',
      collectionLabel: 'Marble Effect',
      finish: 'High Gloss',
      colour: 'Black & Gold',
      colourGroup: 'Bronze / Dark',
      design: 'Dramatic Spanish Dark Vein',
      dimensions: '120 × 278 cm',
      tileLengthCm: 120,
      tileWidthCm: 278,
      thickness: '9 mm',
      material: 'Rectified Full-Body Porcelain',
      applications: ['Commercial', 'Bathrooms', 'Living Rooms', 'Dining Areas'],
      pricePerSqm: 88000,
      cartonCoverage: 3.34,
      tilesPerCarton: 1,
      stockStatus: 'In Stock (Demo)',
      stockCartons: 78,
      technicalSpecs: {
        waterAbsorption: '< 0.5% (ISO 10545-3)',
        slipResistance: 'R9 (High Polish)',
        edgeFinish: 'Laser Rectified',
        frostResistance: 'Frost Proof',
        peiRating: 'PEI IV — Hospitality & Luxury Retail',
        variation: 'V3 Bold Contrast Veining'
      },
      canvasTexture: {
        base: '#1E1D1B',
        secondary: '#2A2825',
        vein: '#C7A667',
        veinSecondary: 'rgba(244, 240, 232, 0.35)',
        style: 'marble',
        gloss: 0.34
      },
      featured: false,
      image: 'static/images/lobby-dark-marble.jpg',
      gallery: [
        'static/images/lobby-dark-marble.jpg',
        'static/images/kitchen-noir-counter.jpg'
      ],
      description: 'Dramatic Spanish dark stone aesthetic illuminated by delicate golden-ochre veining for high-impact hotel lobbies, reception counters and statement baths.'
    },
    {
      sku: 'HC-MB-112',
      name: 'Statuario Blanco Seda',
      collection: 'marble-effect',
      collectionLabel: 'Marble Effect',
      finish: 'Polished',
      colour: 'Pure White',
      colourGroup: 'Ivory / White',
      design: 'Classic Silver-Grey Veining',
      dimensions: '60 × 120 cm',
      tileLengthCm: 60,
      tileWidthCm: 120,
      thickness: '9 mm',
      material: 'Large-Format Porcelain Slab',
      applications: ['Kitchens', 'Bathrooms', 'Living Rooms', 'Bedrooms'],
      pricePerSqm: 62500,
      cartonCoverage: 1.44,
      tilesPerCarton: 2,
      stockStatus: 'In Stock (Demo)',
      stockCartons: 260,
      technicalSpecs: {
        waterAbsorption: '< 0.5% (ISO 10545-3)',
        slipResistance: 'R9 (Polished)',
        edgeFinish: 'Laser Rectified',
        frostResistance: 'Frost Proof',
        peiRating: 'PEI IV — Residential & Light Commercial',
        variation: 'V2 Balanced Fine Veining'
      },
      canvasTexture: {
        base: '#F7F6F3',
        secondary: '#ECEAE5',
        vein: '#9E9B95',
        veinSecondary: 'rgba(133, 129, 122, 0.25)',
        style: 'marble',
        gloss: 0.3
      },
      featured: false,
      image: 'static/images/kitchen-marble-island.jpg',
      gallery: [
        'static/images/kitchen-marble-island.jpg',
        'static/images/living-calacatta-floor.jpg',
        'static/images/bathroom-marble-spa.jpg'
      ],
      description: 'Crisp luminous white marble effect with refined silver-grey veining, suited to curved islands, spa walls and seamless residential flooring.'
    },
    {
      sku: 'HC-ST-211',
      name: 'Caliza Marfil Matte',
      collection: 'stone-effect',
      collectionLabel: 'Stone Effect',
      finish: 'Honed Matte',
      colour: 'Soft Cream',
      colourGroup: 'Beige / Sand',
      design: 'Fine Limestone Grain',
      dimensions: '90 × 90 cm',
      tileLengthCm: 90,
      tileWidthCm: 90,
      thickness: '9 mm',
      material: 'Rectified Porcelain Stoneware',
      applications: ['Living Rooms', 'Bedrooms', 'Dining Areas', 'Offices'],
      pricePerSqm: 38500,
      cartonCoverage: 1.62,
      tilesPerCarton: 2,
      stockStatus: 'In Stock (Demo)',
      stockCartons: 295,
      technicalSpecs: {
        waterAbsorption: '< 0.5% (ISO 10545-3)',
        slipResistance: 'R10 (Honed Matte)',
        edgeFinish: 'Laser Rectified',
        frostResistance: 'Frost Proof',
        peiRating: 'PEI IV — Residential & Office',
        variation: 'V2 Soft Mineral Variation'
      },
      canvasTexture: {
        base: '#E7DFD2',
        secondary: '#DDD3C3',
        vein: '#C9BEA9',
        veinSecondary: 'rgba(133, 129, 122, 0.16)',
        style: 'travertine',
        gloss: 0.06
      },
      featured: false,
      image: 'static/images/ballroom-grand-marble.jpg',
      gallery: [
        'static/images/ballroom-grand-marble.jpg',
        'static/images/collection-stone-effect.jpg'
      ],
      description: 'Quiet warm-ivory Spanish limestone look engineered for calm continuous flooring across residences, boutique offices and dining rooms.'
    },
    {
      sku: 'HC-CN-309',
      name: 'Hormigón Arena Suave',
      collection: 'concrete-effect',
      collectionLabel: 'Concrete Effect',
      finish: 'Matte Silk',
      colour: 'Warm Greige',
      colourGroup: 'Grey / Charcoal',
      design: 'Minimalist Cast Concrete',
      dimensions: '90 × 90 cm',
      tileLengthCm: 90,
      tileWidthCm: 90,
      thickness: '9 mm',
      material: 'Rectified Porcelain Stoneware',
      applications: ['Offices', 'Kitchens', 'Living Rooms', 'Commercial'],
      pricePerSqm: 44000,
      cartonCoverage: 1.62,
      tilesPerCarton: 2,
      stockStatus: 'Made to Order (Demo)',
      stockCartons: 18,
      technicalSpecs: {
        waterAbsorption: '< 0.5% (ISO 10545-3)',
        slipResistance: 'R10 (Architectural Matte)',
        edgeFinish: 'Laser Rectified',
        frostResistance: 'Frost Proof',
        peiRating: 'PEI V — Commercial & Retail',
        variation: 'V2 Soft Architectural Clouding'
      },
      canvasTexture: {
        base: '#B8B2A6',
        secondary: '#A6A094',
        vein: '#8E887D',
        veinSecondary: 'rgba(41, 41, 41, 0.14)',
        style: 'concrete',
        gloss: 0.06
      },
      featured: false,
      image: 'static/images/kitchen-noir-counter.jpg',
      gallery: [
        'static/images/kitchen-noir-counter.jpg',
        'static/images/kitchen-minimal-stone.webp'
      ],
      description: 'Warm greige cast-concrete porcelain balancing industrial restraint with warm Mediterranean undertones for commercial suites and kitchens.'
    }
  ];

  function getBySku(sku) {
    return products.find((p) => p.sku === sku) || products[0];
  }

  return { collections, products, getBySku };
})();
