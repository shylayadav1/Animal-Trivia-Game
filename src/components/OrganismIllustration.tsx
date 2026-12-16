import React from 'react';

export interface OrganismIllustrationProps {
  id: string;
  className?: string;
}

function renderArtwork(id: string): React.ReactNode {
  switch (id) {
    // ================= CHAPTER 1 ORGANISMS =================
    case 'single-cell':
      return (
        <>
          <path
            d="M18 32c0-10 8-17 17-16 9 1 16 7 15 16-1 10-8 16-17 15-8-1-15-6-15-15Z"
            fill="#4AA197"
          />
          <path
            d="M21 31c0-8 6-13 13-12 7 1 12 6 12 12 0 7-6 12-13 11-7 0-12-4-12-11Z"
            fill="#76C2B9"
          />
          <circle cx="33" cy="30" r="6" fill="#2A6F68" />
          <circle cx="31" cy="28" r="2" fill="#E3F1EF" opacity="0.85" />
          <path
            d="M18 33c-5 2-8 7-11 8"
            stroke="#3B827A"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
        </>
      );

    case 'sea-sponge':
      return (
        <>
          <path
            d="M17 48c-2-14 2-30 9-32 4-1 7 3 8 7 2-6 6-11 11-9 6 2 6 18 3 34H17Z"
            fill="#E3A857"
          />
          <path
            d="M22 48c-1-11 2-24 6-26 3-1 5 3 6 7 2-5 5-8 8-6 4 2 4 14 2 25H22Z"
            fill="#F0BE73"
          />
          <ellipse cx="26" cy="21" rx="3" ry="1.8" fill="#9E6A28" />
          <ellipse cx="40" cy="20" rx="3.2" ry="2" fill="#9E6A28" />
          <circle cx="28" cy="34" r="2.2" fill="#B77D32" />
          <circle cx="38" cy="33" r="2.4" fill="#B77D32" />
          <circle cx="33" cy="41" r="2" fill="#B77D32" />
        </>
      );

    case 'jellyfish':
      return (
        <>
          <path
            d="M16 32c0-10 7-18 16-18s16 8 16 18c-5 2-10-1-16 0-6 1-11 2-16 0Z"
            fill="#DF8E78"
          />
          <path
            d="M20 29c1-7 6-11 12-11s11 4 12 11c-4 1-8-1-12 0-4 1-8 1-12 0Z"
            fill="#F3B7A4"
          />
          <path
            d="M22 33c-2 6 2 11-1 17M29 33c1 7-2 12 1 18M36 33c-1 6 2 12 0 18M42 33c2 6-1 11 2 16"
            stroke="#C86D44"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        </>
      );

    case 'flatworm':
      return (
        <>
          <path
            d="M12 37c4-11 14-17 26-16 9 1 14 5 14 11s-5 10-15 11c-10 1-19 2-25-6Z"
            fill="#5E9E8C"
          />
          <path
            d="M17 36c4-7 12-11 21-10 6 0 10 3 10 6 0 4-5 6-12 7-7 1-14 1-19-3Z"
            fill="#88C2B2"
          />
          <circle cx="43" cy="29" r="2.2" fill="#2D2926" />
          <circle cx="44" cy="34" r="2.2" fill="#2D2926" />
        </>
      );

    case 'trilobite':
      return (
        <>
          <ellipse cx="32" cy="34" rx="16" ry="20" fill="#A77A52" />
          <path
            d="M18 27c0-9 6-15 14-15s14 6 14 15H18Z"
            fill="#C7976A"
          />
          <rect x="26" y="16" width="12" height="34" rx="6" fill="#8C623D" />
          <path
            d="M18 33h28M19 39h26M21 45h22"
            stroke="#F6F1E7"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="24" cy="22" r="2.2" fill="#2D2926" />
          <circle cx="40" cy="22" r="2.2" fill="#2D2926" />
        </>
      );

    case 'horseshoe-crab':
      return (
        <>
          <path
            d="M32 45v11"
            stroke="#6E5B4B"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M14 34c0-13 8-22 18-22s18 9 18 22l-4 3H18l-4-3Z"
            fill="#9B7E5C"
          />
          <path
            d="M21 36h22l-3 10H24l-3-10Z"
            fill="#7D6346"
          />
          <path
            d="M23 23c3-4 6-6 9-6s6 2 9 6"
            stroke="#C9AF8E"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="23" cy="28" r="1.8" fill="#2D2926" />
          <circle cx="41" cy="28" r="1.8" fill="#2D2926" />
        </>
      );

    case 'jawless-fish':
      return (
        <>
          <path
            d="M10 34c5-7 15-11 28-10 8 1 14 4 15 8-1 4-7 7-15 8-13 1-23-2-28-6Z"
            fill="#66999B"
          />
          <path
            d="M13 33l-5-5v12l5-5"
            fill="#4B797B"
          />
          <ellipse cx="48" cy="32" rx="4" ry="3.2" fill="#DF8E78" />
          <circle cx="43" cy="30" r="2" fill="#2D2926" />
          <path
            d="M23 29v6M28 29v6M33 29v6"
            stroke="#E3F1EF"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      );

    case 'armored-fish':
      return (
        <>
          <path
            d="M10 35l-4-6v13l4-5 19 3c12 1 22-3 24-9-2-7-12-11-24-10l-19 14Z"
            fill="#567C74"
          />
          <path
            d="M31 20c10-1 19 3 22 10l-9 3 8 4c-4 4-11 6-21 5V20Z"
            fill="#B78355"
          />
          <path d="M44 33l7 3-6 2" fill="#F6F1E7" />
          <circle cx="44" cy="26" r="2.2" fill="#2D2926" />
        </>
      );

    case 'lobe-finned-fish':
      return (
        <>
          <path
            d="M12 34c5-9 17-14 31-12 7 1 12 5 13 10-1 5-6 9-13 10-14 2-26-3-31-8Z"
            fill="#3B827A"
          />
          <path d="M13 34l-6-7v14l6-7Z" fill="#2A625B" />
          <ellipse cx="27" cy="43" rx="6" ry="3.5" transform="rotate(20 27 43)" fill="#D47448" />
          <ellipse cx="39" cy="43" rx="6" ry="3.5" transform="rotate(15 39 43)" fill="#D47448" />
          <circle cx="46" cy="29" r="2.2" fill="#2D2926" />
        </>
      );

    case 'coelacanth':
      return (
        <>
          <path
            d="M13 33c6-10 18-14 31-12 7 1 12 5 12 11 0 5-5 9-12 10-13 2-25-2-31-9Z"
            fill="#3D6980"
          />
          <path d="M14 33l-7-8 2 8-2 8 7-8Z" fill="#2B4E61" />
          <circle cx="31" cy="28" r="2" fill="#C9DCE6" />
          <circle cx="37" cy="34" r="2.2" fill="#C9DCE6" />
          <circle cx="25" cy="35" r="1.8" fill="#C9DCE6" />
          <ellipse cx="36" cy="44" rx="5.5" ry="3" fill="#6D9BB3" />
          <circle cx="48" cy="29" r="2" fill="#FFFDF8" />
        </>
      );

    // ================= CHAPTER 2 ORGANISMS =================
    case 'tiktaalik':
      return (
        <>
          <path
            d="M10 35c7-8 19-11 33-10 7 1 12 3 13 7-1 4-6 7-13 8-14 1-26-1-33-5Z"
            fill="#66996A"
          />
          <path d="M11 35l-6-5v10l6-5Z" fill="#4B754E" />
          <path
            d="M28 38l-3 9M40 38l3 9"
            stroke="#4B754E"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <circle cx="45" cy="27" r="2.5" fill="#FFFDF8" />
          <circle cx="45" cy="27" r="1.3" fill="#2D2926" />
        </>
      );

    case 'early-amphibian':
      return (
        <>
          <path
            d="M12 35c5-7 15-10 27-10 8 0 13 3 14 8 0 5-6 8-14 8-12 0-22-2-27-6Z"
            fill="#5B8A5A"
          />
          <path
            d="M25 38l-2 10M39 38l2 10"
            stroke="#446C43"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <circle cx="45" cy="29" r="2.6" fill="#F9EAE3" />
          <circle cx="45" cy="29" r="1.4" fill="#2D2926" />
        </>
      );

    case 'first-reptile':
      return (
        <>
          <path
            d="M10 38c6-2 12-8 22-9 9-1 16 2 18 6-2 4-8 6-17 6-9 0-16 0-23-3Z"
            fill="#7B9654"
          />
          <path
            d="M27 39l-3 9M40 39l3 9"
            stroke="#59703A"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <circle cx="44" cy="32" r="2" fill="#2D2926" />
        </>
      );

    case 'dimetrodon':
      return (
        <>
          <path
            d="M19 34c1-13 7-21 15-21s12 8 12 21H19Z"
            fill="#D47448"
          />
          <path
            d="M25 34V16M31 34V14M37 34V16"
            stroke="#F9EAE3"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M10 38c6-4 14-6 26-6 10 0 16 2 17 6 0 4-5 6-14 6H21l-11-6Z"
            fill="#8C5B42"
          />
          <path
            d="M24 43v8M40 43v8"
            stroke="#6C432F"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="47" cy="36" r="2" fill="#FFFDF8" />
        </>
      );

    case 'ichthyosaur':
      return (
        <>
          <path
            d="M12 34c7-9 17-12 28-10 7 1 13 4 16 8-4 4-10 6-17 7-11 1-20-1-27-5Z"
            fill="#4B7B8C"
          />
          <path d="M31 23l-4-9 8 8" fill="#375E6C" />
          <path d="M13 34l-6-8 2 8-2 8 6-8Z" fill="#375E6C" />
          <path d="M37 37l-4 8 8-7" fill="#375E6C" />
          <circle cx="45" cy="30" r="2.2" fill="#FFFDF8" />
        </>
      );

    case 'early-archosaur':
      return (
        <>
          <path
            d="M11 35c7-5 15-7 25-7 9 0 15 2 17 6-2 4-8 6-16 6-10 0-18-1-26-5Z"
            fill="#6E8552"
          />
          <path
            d="M28 38l-1 12M40 38l1 12"
            stroke="#4F6338"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="46" cy="31" r="2" fill="#2D2926" />
        </>
      );

    case 'pterosaur':
      return (
        <>
          <path
            d="M10 31c8-7 17-9 24-4 7-5 15-3 20 4-7 2-13 5-20 4-7 1-15-2-24-4Z"
            fill="#C77B58"
          />
          <ellipse cx="32" cy="36" rx="5" ry="7" fill="#9E5B3E" />
          <path d="M32 29l9-10-4 11" fill="#D47448" />
          <circle cx="34" cy="27" r="1.6" fill="#2D2926" />
        </>
      );

    case 'theropod-dinosaur':
      return (
        <>
          <path
            d="M12 37c7-4 14-8 22-11l7-8c4-1 8 1 9 5l-6 4c-1 6-5 11-11 13-7 2-15 1-21-3Z"
            fill="#5B8A5A"
          />
          <path
            d="M29 38l-2 13M36 37l3 14"
            stroke="#3E633D"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <circle cx="44" cy="21" r="1.8" fill="#FFFDF8" />
        </>
      );

    case 'ornithischian-dinosaur':
      return (
        <>
          <path d="M23 23l3-6 4 5 4-6 4 6 4-5 2 6" fill="#D47448" />
          <path
            d="M13 36c2-9 9-14 19-14s16 5 18 14c-4 4-9 6-18 6s-15-2-19-6Z"
            fill="#6B8E62"
          />
          <path d="M47 28l7-4-4 7" fill="#EAE2D3" />
          <path
            d="M23 41v9M40 41v9"
            stroke="#4B6943"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <circle cx="45" cy="33" r="1.8" fill="#2D2926" />
        </>
      );

    case 'archaeopteryx':
      return (
        <>
          <path
            d="M14 40c5-11 13-17 22-18l7-6c3 0 5 2 5 5l-5 3c-2 8-8 14-17 16l-12 5Z"
            fill="#4F7D8C"
          />
          <path d="M21 28l-9-8 14 3" fill="#D47448" />
          <path
            d="M31 39l-1 11M37 38l2 11"
            stroke="#A8763E"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="43" cy="20" r="1.7" fill="#FFFDF8" />
        </>
      );

    case 'cynodont':
      return (
        <>
          <path
            d="M14 38c4-8 12-12 23-11 7 1 13 3 14 8-1 4-6 6-14 6H20l-6-3Z"
            fill="#A67653"
          />
          <path
            d="M24 40v9M40 40v9"
            stroke="#7C5438"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <circle cx="44" cy="32" r="2" fill="#2D2926" />
          <path
            d="M49 36l5-1M49 38l5 1"
            stroke="#2D2926"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      );

    case 'early-burrowing-mammal':
      return (
        <>
          <ellipse cx="32" cy="37" rx="15" ry="10" fill="#8C6D56" />
          <circle cx="40" cy="27" r="4.5" fill="#A98870" />
          <circle cx="41" cy="27" r="2.4" fill="#E6BFB2" />
          <path
            d="M17 39c-5 1-8-2-10-5"
            stroke="#8C6D56"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="43" cy="35" r="2" fill="#2D2926" />
          <circle cx="48" cy="37" r="1.8" fill="#D47448" />
        </>
      );

    // ================= CHAPTER 3 ORGANISMS =================
    case 'fossil-hall':
      return (
        <>
          <rect x="13" y="16" width="38" height="34" rx="6" fill="#D8CFBE" />
          <circle cx="32" cy="33" r="12" fill="#B6AA94" />
          <path
            d="M32 33c0-3 3-5 5-3 3 2 2 7-2 8-5 1-9-3-8-8 1-6 6-9 11-7"
            stroke="#756D65"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
        </>
      );

    case 'cenozoic-mammal-boom':
      return (
        <>
          <circle cx="23" cy="38" r="9" fill="#9E7356" />
          <circle cx="41" cy="37" r="10" fill="#C88B5E" />
          <circle cx="32" cy="24" r="9" fill="#6E8F7B" />
          <circle cx="29" cy="22" r="2" fill="#FFFDF8" />
          <circle cx="35" cy="22" r="2" fill="#FFFDF8" />
        </>
      );

    case 'early-primate':
      return (
        <>
          <path
            d="M17 44c-4-7 0-16 6-19"
            stroke="#8A654A"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse cx="31" cy="36" rx="9" ry="11" fill="#9C7355" />
          <circle cx="36" cy="23" r="8" fill="#B58968" />
          <circle cx="34" cy="22" r="2.2" fill="#2D2926" />
          <circle cx="39" cy="22" r="2.2" fill="#2D2926" />
        </>
      );

    case 'pakicetus':
      return (
        <>
          <path
            d="M12 37c6-4 14-6 24-6 8 0 14 2 16 6-2 3-7 5-15 5H21l-9-5Z"
            fill="#8D7A67"
          />
          <path
            d="M23 41v10M39 41v10"
            stroke="#6E5D4D"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <circle cx="46" cy="34" r="1.8" fill="#2D2926" />
        </>
      );

    case 'ambulocetus':
      return (
        <>
          <path
            d="M10 35c7-6 18-9 31-7 7 1 12 3 13 7-1 4-6 7-14 7-12 1-23-2-30-7Z"
            fill="#4F797A"
          />
          <path
            d="M25 40l-4 9h6M39 40l3 9h5"
            stroke="#3A5B5C"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <circle cx="47" cy="31" r="2" fill="#FFFDF8" />
        </>
      );

    case 'early-carnivoran':
      return (
        <>
          <path
            d="M13 37c5-6 13-9 23-8 7 1 12 3 14 7-2 4-7 6-14 6H20l-7-5Z"
            fill="#B5754A"
          />
          <path d="M39 29l3-6 4 5" fill="#9A5D36" />
          <path
            d="M24 41v9M40 41v9"
            stroke="#874F2C"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <circle cx="45" cy="33" r="1.8" fill="#2D2926" />
        </>
      );

    case 'saber-toothed-cat':
      return (
        <>
          <circle cx="32" cy="31" r="14" fill="#D99B58" />
          <circle cx="22" cy="20" r="4" fill="#C48341" />
          <circle cx="42" cy="20" r="4" fill="#C48341" />
          <ellipse cx="32" cy="35" rx="7" ry="5" fill="#F6E6CF" />
          <path d="M26 38l2 12 3-11M38 38l-2 12-3-11" fill="#FFFDF8" />
          <circle cx="27" cy="28" r="2.2" fill="#2D2926" />
          <circle cx="37" cy="28" r="2.2" fill="#2D2926" />
        </>
      );

    case 'woolly-mammoth':
      return (
        <>
          <ellipse cx="30" cy="34" rx="16" ry="13" fill="#7D563B" />
          <circle cx="41" cy="27" r="9" fill="#8C6245" />
          <path
            d="M46 31c4 5 2 13-3 16"
            stroke="#8C6245"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M44 34c8 1 12-4 10-10"
            stroke="#F6F1E7"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M22 44v9M36 44v9"
            stroke="#63422B"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="42" cy="25" r="1.8" fill="#2D2926" />
        </>
      );

    // ================= CHAPTER 4 ORGANISMS =================
    case 'modern-birds':
      return (
        <>
          <path
            d="M15 38c6-10 15-14 23-13 5 1 9 4 9 9 0 7-7 11-16 11-7 0-12-2-16-7Z"
            fill="#4E8FA3"
          />
          <path d="M46 31l7 2-7 3" fill="#E3A857" />
          <path d="M21 31c5-5 11-5 15 0-4 4-10 4-15 0Z" fill="#76B4C7" />
          <circle cx="42" cy="30" r="1.8" fill="#2D2926" />
        </>
      );

    case 'modern-whale':
      return (
        <>
          <path
            d="M12 35c5-11 17-16 32-13 7 1 12 5 12 11 0 6-6 9-16 10-12 1-22-2-28-8Z"
            fill="#3B7A8C"
          />
          <path d="M13 35l-6-7 2 7-2 7 6-7Z" fill="#2A5B69" />
          <path
            d="M25 40c6 2 14 2 22 0"
            stroke="#C9E3EA"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="48" cy="30" r="2" fill="#FFFDF8" />
        </>
      );

    case 'sea-turtle':
      return (
        <>
          <ellipse cx="31" cy="34" rx="14" ry="11" fill="#4C7D55" />
          <ellipse cx="31" cy="34" rx="9" ry="7" fill="#71A379" />
          <circle cx="47" cy="33" r="4.5" fill="#639169" />
          <path
            d="M36 24l6-7M36 44l6 7M22 25l-4-5M22 43l-4 5"
            stroke="#4C7D55"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <circle cx="48" cy="32" r="1.5" fill="#2D2926" />
        </>
      );

    case 'great-ape':
      return (
        <>
          <ellipse cx="32" cy="37" rx="13" ry="14" fill="#5B493E" />
          <circle cx="32" cy="23" r="10" fill="#5B493E" />
          <ellipse cx="32" cy="25" rx="6.5" ry="5.5" fill="#C49A7C" />
          <circle cx="29" cy="23" r="1.7" fill="#2D2926" />
          <circle cx="35" cy="23" r="1.7" fill="#2D2926" />
        </>
      );

    case 'early-hominin':
      return (
        <>
          <circle cx="32" cy="18" r="6.5" fill="#B57B56" />
          <path
            d="M25 27c0-2 3-3 7-3s7 1 7 3v12H25V27Z"
            fill="#C86D44"
          />
          <path
            d="M28 39v14M36 39v14M25 28l-5 10M39 28l5 10"
            stroke="#8C593B"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      );

    case 'coral-colony':
      return (
        <>
          <path d="M14 48h36v4H14v-4Z" fill="#C7976A" />
          <path
            d="M22 48V30M22 36l-6-7M22 33l6-7M34 48V24M34 32l-7-6M34 29l7-6M44 48V31M44 37l5-7"
            stroke="#DF8E78"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="16" cy="29" r="3" fill="#F0BE73" />
          <circle cx="34" cy="23" r="3.2" fill="#F0BE73" />
          <circle cx="49" cy="30" r="2.8" fill="#F0BE73" />
        </>
      );

    case 'gray-wolf':
      return (
        <>
          <path
            d="M12 37c6-6 14-8 24-7 7 1 12 3 15 7-2 4-7 6-14 6H20l-8-6Z"
            fill="#7E8487"
          />
          <path d="M38 28l3-8 5 6 4-6 1 9" fill="#63686B" />
          <path
            d="M23 41v10M39 41v10M13 38l-6-4"
            stroke="#63686B"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="46" cy="33" r="1.8" fill="#FFFDF8" />
        </>
      );

    case 'modern-human':
      return (
        <>
          <circle cx="32" cy="17" r="6.5" fill="#C49A7C" />
          <path d="M26 14c1-4 11-4 12 0" stroke="#5B493E" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <rect x="25" y="25" width="14" height="14" rx="5" fill="#3B827A" />
          <path
            d="M28 39v14M36 39v14M24 27l-5 11M40 27l5 11"
            stroke="#A67653"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
        </>
      );

    case 'bat':
      return (
        <>
          <path
            d="M8 31c7-8 15-7 20 0l4-4 4 4c5-7 13-8 20 0-5 7-11 9-18 6l-6 6-6-6c-7 3-13 1-18-6Z"
            fill="#665863"
          />
          <ellipse cx="32" cy="34" rx="5" ry="7" fill="#857482" />
          <path d="M29 27l-2-5 4 3M35 27l2-5-4 3" fill="#665863" />
          <circle cx="30" cy="32" r="1.5" fill="#FFFDF8" />
          <circle cx="34" cy="32" r="1.5" fill="#FFFDF8" />
        </>
      );

    // ================= CATALYSTS (ENVIRONMENTS, TRAITS, EVENTS) =================
    case 'warm-ocean':
      return (
        <>
          <circle cx="42" cy="20" r="7" fill="#E3A857" />
          <path
            d="M10 34c6-4 12 4 18 0s12 4 18 0 6 4 8 3v14H10V34Z"
            fill="#3B827A"
          />
          <path
            d="M10 42c6-3 12 3 18 0s12 3 18 0 6 3 8 2v7H10v-9Z"
            fill="#5BA8A0"
          />
        </>
      );

    case 'deep-ocean':
      return (
        <>
          <rect x="12" y="16" width="40" height="34" rx="10" fill="#2A4D59" />
          <path
            d="M14 28c6-3 12 3 18 0s12 3 18 0"
            stroke="#5C8FA1"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="24" cy="39" r="2.5" fill="#A5D8DD" />
          <circle cx="38" cy="36" r="2" fill="#A5D8DD" />
          <circle cx="31" cy="43" r="1.8" fill="#A5D8DD" />
        </>
      );

    case 'shallow-swamp':
      return (
        <>
          <path d="M12 40h40v10H12V40Z" fill="#7A9E65" />
          <path
            d="M22 40V20M31 40V16M40 40V22"
            stroke="#4B754E"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <ellipse cx="31" cy="19" rx="3" ry="5" fill="#8C5B42" />
        </>
      );

    case 'shallow-sea':
      return (
        <>
          <path d="M10 38c10-6 34-6 44 0v12H10V38Z" fill="#5BA8A0" />
          <path d="M12 46c12-4 28-4 40 0v4H12v-4Z" fill="#E3C18D" />
        </>
      );

    case 'ocean-return':
      return (
        <>
          <path
            d="M14 40c6-4 12 4 18 0s12 4 18 0v10H14V40Z"
            fill="#3B827A"
          />
          <path
            d="M32 16v18m0 0-7-7m7 7 7-7"
            stroke="#D47448"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </>
      );

    case 'nocturnal-forest':
    case 'treetops':
      return (
        <>
          <path d="M29 48V32h6v16h-6Z" fill="#7D563B" />
          <circle cx="32" cy="26" r="13" fill="#5B8A5A" />
          <circle cx="24" cy="29" r="8" fill="#466E45" />
          <circle cx="40" cy="29" r="8" fill="#466E45" />
          {id === 'nocturnal-forest' && (
            <circle cx="47" cy="16" r="5" fill="#E3C18D" />
          )}
        </>
      );

    case 'asteroid-strike':
      return (
        <>
          <path
            d="M44 12L24 32"
            stroke="#D47448"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle cx="23" cy="33" r="9" fill="#6E5B4B" />
          <path
            d="M12 48c6-5 14-7 20-7s14 2 20 7"
            stroke="#C86D44"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
        </>
      );

    case 'ice-age':
      return (
        <>
          <path d="M12 48L26 20l10 16 7-10 11 22H12Z" fill="#9BC4CF" />
          <path d="M20 32l6-12 6 10-6 2-6 0Z" fill="#FFFDF8" />
        </>
      );

    case 'hard-shell':
    case 'hard-shelled-egg':
      return (
        <ellipse
          cx="32"
          cy="33"
          rx="14"
          ry="18"
          fill={id === 'hard-shelled-egg' ? '#EFE4CE' : '#A77A52'}
        />
      );

    case 'feathers':
    case 'wing-membrane':
    case 'night-echolocation':
      return (
        <>
          <path
            d="M16 44C20 26 32 16 48 16c-2 15-12 26-32 28Z"
            fill={id === 'feathers' ? '#4E8FA3' : '#857482'}
          />
          <path
            d="M16 44L44 19"
            stroke="#FFFDF8"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      );

    case 'stinging-cells':
      return (
        <>
          <circle cx="32" cy="28" r="11" fill="#DF8E78" />
          <path
            d="M24 38c-2 6 2 10 0 14M32 39v14M40 38c2 6-2 10 0 14"
            stroke="#C86D44"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
        </>
      );

    case 'bilateral-symmetry':
      return (
        <>
          <path d="M30 16c-9 2-15 10-15 18s6 14 15 14V16Z" fill="#5B8A5A" />
          <path d="M34 16c9 2 15 10 15 18s-6 14-15 14V16Z" fill="#85B384" />
        </>
      );

    case 'backbone':
      return (
        <>
          <rect x="28" y="14" width="8" height="8" rx="3" fill="#EAE2D3" />
          <rect x="28" y="24" width="8" height="8" rx="3" fill="#D4C7B0" />
          <rect x="28" y="34" width="8" height="8" rx="3" fill="#EAE2D3" />
          <rect x="28" y="44" width="8" height="8" rx="3" fill="#D4C7B0" />
        </>
      );

    case 'jaws':
    case 'carnassial-teeth':
      return (
        <>
          <path d="M14 26h36l-4 7H18l-4-7Z" fill="#DF8E78" />
          <path d="M14 40h36l-4-7H18l-4 7Z" fill="#C86D44" />
          <path d="M21 26l4 7 4-7 4 7 4-7 4 7 4-7" fill="#FFFDF8" />
        </>
      );

    case 'muscular-fins':
    case 'lungs-four-legs':
      return (
        <>
          <path
            d="M21 20v16l-7 11M43 20v16l7 11"
            stroke="#5B8A5A"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <circle cx="21" cy="20" r="5" fill="#3B827A" />
          <circle cx="43" cy="20" r="5" fill="#3B827A" />
        </>
      );

    case 'sail-fin-dry-land':
      return (
        <>
          <path d="M16 42c2-15 10-25 18-25s14 10 14 25H16Z" fill="#D47448" />
          <path d="M25 42V21M32 42V18M39 42V22" stroke="#F6F1E7" strokeWidth="2.5" strokeLinecap="round" />
        </>
      );

    case 'upright-legs':
    case 'swift-bipedal':
    case 'savanna-upright':
      return (
        <>
          <path
            d="M27 16v20l-6 14M37 16v20l6 14"
            stroke="#5B8A5A"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <circle cx="32" cy="15" r="5.5" fill="#D47448" />
        </>
      );

    case 'plant-diet-armor':
      return (
        <>
          <path d="M18 40c4-14 16-22 28-22-2 14-12 24-28 22Z" fill="#5B8A5A" />
          <path d="M18 40l24-18" stroke="#EAE2D3" strokeWidth="2.5" strokeLinecap="round" />
        </>
      );

    case 'fur-warm-blood':
      return (
        <>
          <path d="M20 44c0-11 5-22 12-26 7 4 12 15 12 26-4 4-8 6-12 6s-8-2-12-6Z" fill="#C86D44" />
          <path d="M26 44c0-7 3-13 6-16 3 3 6 9 6 16-2 2-4 3-6 3s-4-1-6-3Z" fill="#E3A857" />
        </>
      );

    case 'hooves-grasslands':
      return (
        <>
          <path d="M12 44h40v6H12v-6Z" fill="#9EB36B" />
          <path d="M23 20v18h8V20h-8ZM33 20v18h8V20h-8Z" fill="#8C6245" />
          <rect x="23" y="36" width="8" height="6" rx="2" fill="#2D2926" />
          <rect x="33" y="36" width="8" height="6" rx="2" fill="#2D2926" />
        </>
      );

    default:
      return (
        <>
          <circle cx="32" cy="32" r="18" fill="#5B8A5A" opacity="0.22" />
          <path
            d="M22 32c0-6 4-10 10-10s10 4 10 10-4 10-10 10-10-4-10-10Z"
            fill="#5B8A5A"
          />
          <circle cx="32" cy="32" r="4.5" fill="#FFFDF8" />
        </>
      );
  }
}

export function OrganismIllustration({
  id,
  className = 'h-12 w-12',
}: OrganismIllustrationProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-hidden="true"
    >
      {renderArtwork(id)}
    </svg>
  );
}
