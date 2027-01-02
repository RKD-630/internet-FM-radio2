// ==========================================================================
// RKD FM | CYBER RADIO DECK ENGINE
// ==========================================================================

// API Configurations
const API_ENDPOINTS = [
    'https://de1.api.radio-browser.info/json',
    'https://at1.api.radio-browser.info/json',
    'https://nl1.api.radio-browser.info/json',
    'https://fr1.api.radio-browser.info/json'
];
let currentApiIndex = 0;
let API_BASE = API_ENDPOINTS[currentApiIndex];

const DEFAULT_LIMIT = 200;
const DEFAULT_STATION_LOGO = 'logo.png';
const AIR_AKASHVANI_LOGO = 'air_akashvani_logo.jpg';
const FM_RAINBOW_LOGO = 'fm_rainbow_logo.jpg';
const VIVIDH_BHARTI_LOGO = 'vividh_bharti_logo.png';

function isFmRainbowName(name) {
    if (!name || typeof name !== 'string') return false;
    return /fm[\s-]*rainbow/i.test(name);
}

function isVividhBhartiName(name) {
    if (!name || typeof name !== 'string') return false;
    return /vividh[\s-]*bhar(?:at[hi]?|ti)/i.test(name);
}

function isAirOrAkashvaniName(name) {
    if (!name || typeof name !== 'string') return false;
    return /\bair\b/i.test(name)
        || /akash\s*[vw]ani|aakash\s*[vw]ani|all\s+india\s+radio/i.test(name);
}

function getStationBrandLogo(name) {
    if (isFmRainbowName(name)) return FM_RAINBOW_LOGO;
    if (isVividhBhartiName(name)) return VIVIDH_BHARTI_LOGO;
    if (isAirOrAkashvaniName(name)) return AIR_AKASHVANI_LOGO;
    return '';
}

function isDefaultLogo(url) {
    if (!url || typeof url !== 'string') return true;
    const clean = url.trim().toLowerCase();
    if (!clean) return true;
    return ['rkd_white_logo.png', 'rkd_logo.png', 'logo.png'].some(file =>
        clean === file || clean.endsWith('/' + file) || clean.endsWith('\\' + file)
    );
}

// Security: Universal HTML Entity Encoder
function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// Security: Protocol & URL Sanitizer (blocks javascript:, data:, vbscript:)
function sanitizeUrl(url) {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (/^(https?:|\/|\.\/)/i.test(trimmed)) {
        return trimmed;
    }
    if (/^[a-z0-9][a-z0-9._/-]*\.(png|jpe?g|webp|gif|svg|ico)(\?[^#\s]*)?$/i.test(trimmed)) {
        return trimmed;
    }
    return '';
}

const CUSTOM_SINGER_STATIONS = [
    {
        stationuuid: 'custom-mohammed-rafi-radio',
        name: 'Mohammed Rafi Hits',
        url_resolved: 'https://stream.zeno.fm/0zkr7x8ztm0uv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/mohammed-rafi.jpg',
        country: 'India',
        tags: 'singer, mohammed rafi, hindi, classics, oldies',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-arijit-singh-radio',
        name: 'Arijit Singh Hits',
        url_resolved: 'https://drive.uber.radio/uber/bollywoodlove/icecast.audio',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/arijit-singh.jpg',
        country: 'India',
        tags: 'singer, arijit singh, hindi, romantic, bollywood',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-asha-bhosle-radio',
        name: 'Asha Bhosle Hits',
        url_resolved: 'https://stream.zeno.fm/g95zm67prfhvv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/asha-bhosle.jpg',
        country: 'India',
        tags: 'singer, asha bhosle, hindi, classics, retro',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-alka-yagnik-radio',
        name: 'Alka Yagnik Radio',
        url_resolved: 'https://stream.zeno.fm/rm4i9pdex3cuv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/alka-yagnik.jpg',
        country: 'India',
        tags: 'singer, alka yagnik, 90s, hindi, melodies',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-sonu-nigam-radio',
        name: 'Sonu Nigam Special',
        url_resolved: 'https://streaming.exclusive.radio/uber/bollywoodsonunigam/icecast.audio',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/sonu-nigam.jpg',
        country: 'India',
        tags: 'singer, sonu nigam, hindi, romantic',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-vishal-shekhar-radio',
        name: 'Vishal Shekhar Hits',
        url_resolved: 'https://drive.uber.radio/uber/bollywoodnow/icecast.audio?artist=vishalshekhar',
        favicon: '',
        country: 'India',
        tags: 'singer, vishal shekhar, hindi, bollywood',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-kishore-kumar-radio',
        name: 'Kishore Kumar Radio Hits',
        url_resolved: 'https://stream.zeno.fm/0ghtfp8ztm0uv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/mohammed-rafi.jpg',
        country: 'India',
        tags: 'singer, kishore kumar, hindi, classics, retro, oldies',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-lata-mangeshkar-radio',
        name: 'Lata Mangeshkar Golden Hits',
        url_resolved: 'https://stream.zeno.fm/g95zm67prfhvv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/asha-bhosle.jpg',
        country: 'India',
        tags: 'singer, lata mangeshkar, hindi, classics, retro, oldies',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-mukesh-radio-hits',
        name: 'Mukesh Super Hits',
        url_resolved: 'https://stream.zeno.fm/0zkr7x8ztm0uv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/mohammed-rafi.jpg',
        country: 'India',
        tags: 'singer, mukesh, hindi, classics, retro, oldies',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-kumar-sanu-radio',
        name: 'Kumar Sanu Radio',
        url_resolved: 'https://stream.zeno.fm/shxt7qxapy8uv',
        favicon: 'https://vividhbharati.in/uploads/kumar-sanu-songs.jpg',
        country: 'India',
        tags: 'singer, kumar sanu, kimar sanu, 90s, hindi, bollywood, romantic, hits',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-mohammed-aziz-radio',
        name: 'Mohammed Aziz Radio',
        url_resolved: 'https://stream.zeno.fm/p5ny63td1d0uv',
        favicon: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ66MM3RZ5xdPsuBvPado92t7nUnihr81Pnu9AbonIGDg&s',
        country: 'India',
        tags: 'singer, mohammed aziz, mohanned aziz, aziz, 80s, 90s, hindi, classics, retro',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-shreya-ghoshal-radio',
        name: 'Shreya Ghoshal Radio',
        url_resolved: 'https://drive.uber.radio/uber/bollywoodshreyaghosal/icecast.audio',
        favicon: 'https://radiosindia.com/images/shreyaghosal.jpg',
        country: 'India',
        tags: 'singer, shreya ghoshal, shreyaghosal, hindi, romantic, bollywood, melodies',
        lastcheckok: 1
    },
    {
        stationuuid: '9ac56793-3587-4777-848f-6d16cc94ae20',
        name: 'Humm 80s Jukebox',
        url_resolved: 'https://playerservices.streamtheworld.com/api/livestream-redirect/HUMMJUKEBOX_S01AAC.aac',
        favicon: 'https://images.ctfassets.net/r65x6q43xsmv/6eNJjfz7sWcEYvbiOC60Ss/a4c2bf884843341f1a0e593564a0044a/jukebox_sqaure.png?w=600&fm=jpg&q=85',
        country: 'New Zealand',
        tags: 'singer, 1980s, 80s, hindi, bollywood, retro, jukebox',
        lastcheckok: 1
    }
];

const CUSTOM_GHAZAL_STATIONS = [
    {
        stationuuid: 'custom-gazal-radio-london',
        name: 'Gazal Radio London',
        url_resolved: 'https://streaming.webhostnepal.com/8018/stream',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/10/gazal-radio-london-uk.png',
        country: 'India',
        tags: 'ghazal, gazal, hindi, poetry, classic',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-gyansthali-896-fm',
        name: 'Radio Gyansthali 89.6 FM',
        url_resolved: 'https://streamasiacdn.atc-labs.com/gyansthali.aac',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radiogyansthali.jpg',
        country: 'India',
        tags: 'ghazal, gazal, gyansthali, 89.6 fm, hindi',
        lastcheckok: 1
    }
];

const CUSTOM_PUNJABI_STATIONS = [
    {
        stationuuid: 'custom-easy-punjabi-radio',
        name: 'Easy Punjabi Radio',
        url_resolved: 'https://ais-sa1.streamon.fm/7676_48k.aac',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/easy-96-radio.jpg',
        country: 'India',
        tags: 'punjabi, easy punjabi, pop, folk, ghazal',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-panjabi-ghazal',
        name: 'Radio Panjabi Ghazal & Folk',
        url_resolved: 'https://s20.reliastream.com/stream/8134',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radio-panjabi.jpg',
        country: 'India',
        tags: 'punjabi, ghazal, radio panjabi, folk, poetry',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-harman-radio-punjabi',
        name: 'Harman Radio Punjabi',
        url_resolved: 'http://harmanradio.net:8000/channel1_HQ.mp3',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/harman-radio.jpg',
        country: 'Australia',
        tags: 'punjabi, harman, folk, sikh, music',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-sher-e-punjab-radio',
        name: 'Sher E Punjab AM 600',
        url_resolved: 'https://ais-sa1.streamon.fm/7676_48k.aac',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/sher-e-punjab.jpg',
        country: 'Canada',
        tags: 'punjabi, sher e punjab, news, talk',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akash-radio-punjabi',
        name: 'Akash Radio Punjabi',
        url_resolved: 'http://c2.radioboss.fm:8276/stream',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/akash-radio.jpg',
        country: 'UK',
        tags: 'punjabi, akash, asian, hits',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akash-radio-london-punjabi',
        name: 'Akash Radio London Punjabi',
        url_resolved: 'http://radio.canstream.co.uk:8161/stream',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/akash-london.jpg',
        country: 'UK',
        tags: 'punjabi, akash london, asian',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-panj-punjabi',
        name: 'Radio Panj 1521AM',
        url_resolved: 'http://s3.voscast.com:11264/stream',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radio-panj.jpg',
        country: 'UK',
        tags: 'punjabi, radio panj, asian, music',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-myradio-580am-punjabi',
        name: 'MyRadio 580 AM Punjabi',
        url_resolved: 'http://ais-sa1.streamon.fm/7681_64k.mp3',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/myradio-580.jpg',
        country: 'Canada',
        tags: 'punjabi, 580am, hindi, music',
        lastcheckok: 1
    }
];

const CUSTOM_BHAKTI_STATIONS = [
    {
        stationuuid: 'custom-bhaktiworld-bhagavad-gita',
        name: 'Bhaktiworld Media Bhagavad Gita',
        url_resolved: 'http://radio2bindia.out.airtime.pro:8000/radio2bindia_a',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'bhaktiworld media bhagavad gita, bhagavad gita, gita, bhakti, devotional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bhagavad-gita-radio',
        name: 'Bhagavad Gita Radio',
        url_resolved: 'https://radio.shaivam.org/listen/shiva-tattvam/radio.mp3',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'bhagavad gita radio, bhagavad gita, gita, devotional, mantra',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-classic-radio-bhakti-sangeet',
        name: 'Classic Radio Bhakti Sangeet',
        url_resolved: 'http://ibadat.out.airtime.pro:8000/ibadat_a',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'classic radio bhakti sangeet, bhakti, sangeet, devotional, bhajan, classic',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-shaiva-lahari',
        name: 'Shaiva Lahari',
        url_resolved: 'https://radio.shaivam.org/listen/shiva-tattvam/radio.mp3',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'bhakti, shaiva, shiva, lahari, devotional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-2b-radio-sangam-ganesha',
        name: '2B! Radio Sangam Ganesha',
        url_resolved: 'http://radio2bindia.out.airtime.pro:8000/radio2bindia_a',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'bhakti, ganesha, sangam, devotional, mantra',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-2b-radio-sangam-meditation',
        name: '2B! Radio Sangam Meditation',
        url_resolved: 'https://streaming.positivity.radio/pr/posimeditation/icecast.audio',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'bhakti, meditation, sangam, spiritual, peace',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bhajans-radio-guyana',
        name: 'Bhajans Radio Guyana',
        url_resolved: 'https://s3.citrus3.com:8042/stream',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/07/bhajan-radio-guyana.jpg',
        country: 'India',
        tags: 'bhakti, bhajans, guyana, devotional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-2b-radio-sangam-shiva',
        name: '2B! Radio Sangam Shiva',
        url_resolved: 'http://hot.out.airtime.pro:8000/hot_a',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'bhakti, shiva, sangam, spiritual',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bhakti-world-hanuman',
        name: 'Bhakti World - Hanuman',
        url_resolved: 'http://2bhanuman.out.airtime.pro:8000/2bhanuman_a',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'bhakti, hanuman, devotional, hindi',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bhakti-world-media-shiva',
        name: 'Bhakti World Media - Shiva',
        url_resolved: 'https://radio.shaivam.org/listen/shiva-tattvam/radio.mp3',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'bhakti, shiva, mantra, hindi',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bhakti-world-krishna',
        name: 'Bhakti World - Krishna',
        url_resolved: 'http://millenniumhits.out.airtime.pro:8000/millenniumhits_a',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'bhakti, krishna, sangeet, hindi',
        lastcheckok: 1
    }
];

const CUSTOM_HINDI_STATIONS = [
    {
        stationuuid: 'custom-vividh-bharati-kanpur',
        name: 'Vividh Bharati Kanpur FM',
        url_resolved: 'https://radio.wavespb.com/live/278ca8613f27411e/278ca8613f27411e.m3u8',
        fallbackUrls: [
            'https://radio.wavespb.com/live/146ed6ec6dea5a24/146ed6ec6dea5a24.m3u8',
            'https://air.pc.cdn.bitgravity.com/air/live/pbaudio001/playlist.m3u8'
        ],
        favicon: 'vividh_bharti_logo.png',
        country: 'India',
        tags: 'air, akashvani, vividh bharati, kanpur, hindi, entertainment, retro',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-rainbow-kanpur',
        name: 'AIR FM Rainbow Kanpur',
        url_resolved: 'https://radio.wavespb.com/live/c0df5324304ad39e/c0df5324304ad39e.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'air, rainbow fm, kanpur, hindi, entertainment',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-rainbow-lucknow',
        name: 'AIR FM Rainbow Lucknow',
        url_resolved: 'https://radio.wavespb.com/live/81c465a355a1ea65/81c465a355a1ea65.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'air, rainbow fm, lucknow, hindi, entertainment',
        lastcheckok: 1
    },
    {
        stationuuid: '6dea9436-96bd-480a-adf6-ec44038f7235',
        name: 'Radio Mirchi Lucknow',
        url_resolved: 'https://stream.zeno.fm/wgaznsmt92quv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/05/radio-mirchi-hindi-fm.jpg',
        country: 'India',
        tags: 'hindi, mirchi, lucknow, bollywood',
        lastcheckok: 1
    },
    {
        stationuuid: '6de7e6da-5c4f-4264-ab2d-bbc731219f7d',
        name: 'Hits Of Bollywood',
        url_resolved: 'https://stream.zeno.fm/8ty8szwpwfeuv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bollywood-hits.jpg',
        country: 'India',
        tags: 'hindi, bollywood, india, music, pop, hits of bollywood',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radionev-24x-hits',
        name: 'RadioNev 24x Hits',
        url_resolved: 'https://a7.asurahosting.com:8140/radio.mp3',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radio-24.jpg',
        country: 'India',
        tags: 'hindi, bollywood, top 40, music, radionev',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-instrumental-music-radio',
        name: 'Instrumental Music Radio',
        url_resolved: 'https://stream.zeno.fm/yv2k0dp18vzuv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bollywood-hits.jpg',
        country: 'India',
        tags: 'instumental-music-radio, instrumental, hindi, music, relax',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-exclusive-bollywood-hits',
        name: 'Exclusive Bollywood Hits',
        url_resolved: 'https://stream.zeno.fm/143d7gty24zuv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bollywood-hits.jpg',
        country: 'India',
        tags: 'exclusivebollywood, bollywood, hindi, exclusive, music',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-gupshup-fm',
        name: 'Radio Gupshup FM',
        url_resolved: 'https://s3.citrus3.com:8042/stream',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radio-city-hindi.jpg',
        country: 'India',
        tags: 'gup shup, gupshup, hindi, talk, bollywood',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-goldy-mukesh-radio',
        name: 'Goldy Mukesh Radio',
        url_resolved: 'https://stream.zeno.fm/0zkr7x8ztm0uv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/mohammed-rafi.jpg',
        country: 'India',
        tags: 'goldy mukesh, mukesh, hindi, retro, classic, oldies',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-tune-india-radio',
        name: 'Tune India Radio',
        url_resolved: 'https://ais-sa1.streamon.fm/7676_48k.aac',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/easy-96-radio.jpg',
        country: 'India',
        tags: 'tune india radio, tune india, hindi, bollywood, australia',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-easy-96-radio',
        name: 'Easy 96 Radio',
        url_resolved: 'https://drive.uber.radio/uber/bollywoodnow/icecast.audio',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/easy-96-radio.jpg',
        country: 'India',
        tags: 'hindi, easy 96, pop, bollywood, bhakti',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-mirchi-hindi',
        name: 'Radio Mirchi Hindi',
        url_resolved: 'https://eu8.fastcast4u.com/proxy/clyedupq/stream',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radio-mirchi-hindi.jpg',
        country: 'India',
        tags: 'hindi, bollywood, mirchi, top 40',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-mirchi-love',
        name: 'Mirchi Love Hindi',
        url_resolved: 'https://drive.uber.radio/uber/bollywoodlove/icecast.audio',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/mirchi-love-hindi.jpg',
        country: 'India',
        tags: 'hindi, romantic, love, bollywood',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-red-fm-hindi',
        name: 'Red FM 93.5',
        url_resolved: 'https://funasia.streamguys1.com/live9',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/red-fm.jpg',
        country: 'India',
        tags: 'hindi, superhits, red fm, bajate raho',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-city-hindi',
        name: 'Radio City Hindi',
        url_resolved: 'http://162.244.80.118:9460/stream.mp3',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radio-city-hindi.jpg',
        country: 'India',
        tags: 'hindi, city, bollywood, hits',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-big-fm-hindi',
        name: '92.7 BIG FM',
        url_resolved: 'https://ice10.securenetsystems.net/CKYR',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/big-fm.jpg',
        country: 'India',
        tags: 'hindi, big fm, retro, classic',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-vividh-bharati',
        name: 'Vividh Bharati AIR',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio001/playlist.m3u8',
        fallbackUrls: ['https://radio.wavespb.com/live/146ed6ec6dea5a24/146ed6ec6dea5a24.m3u8'],
        favicon: 'vividh_bharti_logo.png',
        country: 'India',
        tags: 'hindi, air, doordarshan, news, oldies',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-gold-fm',
        name: 'AIR FM Gold Hindi',
        url_resolved: 'https://radio.wavespb.com/live/84ad819b3f45dc08/84ad819b3f45dc08.m3u8',
        fallbackUrls: [
            'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio057/hlspbaudio05764kbps.m3u8',
            'https://air.pc.cdn.bitgravity.com/air/live/pbaudio021/chunklist.m3u8'
        ],
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'hindi, air gold, fm gold, classics, bollywood',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-one-hindi',
        name: '94.3 Radio One Hindi',
        url_resolved: 'https://streams.radio.co/s8d06d0298/listen',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radio-one-hindi.jpg',
        country: 'India',
        tags: 'hindi, radio one, retro, international',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-fever-104-fm',
        name: 'Fever 104 FM',
        url_resolved: 'https://radio.canstream.co.uk:8115/live.mp3',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/fever-104-fm.jpg',
        country: 'India',
        tags: 'hindi, fever 104, bollywood, pop',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-udaan-hindi',
        name: 'Radio Udaan Hindi',
        url_resolved: 'https://stream.radioudaan.com/listen/radio_udaan/radio.mp3',
        favicon: 'https://radioudaan.com/sites/default/files/Radioudaan%20small%202_0.png',
        country: 'India',
        tags: 'hindi, radio udaan, talk, music, bollywood',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-24-hindi',
        name: 'Radio 24 Hindi',
        url_resolved: 'https://s7.everestcast.com:1155/stream',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radio-24.jpg',
        country: 'India',
        tags: 'hindi, radio 24, hits, pop, classics',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bollywood-2010s',
        name: 'Bollywood 2010s Hits',
        url_resolved: 'https://drive.uber.radio/uber/bollywood2010s/icecast.audio',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bollywood-hits.jpg',
        country: 'India',
        tags: 'hindi, bollywood, 2010s, romantic, pop',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-maharani',
        name: 'Radio Maharani',
        url_resolved: 'https://streamasiacdn.atc-labs.com/radiomaharani.aac',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radio-maharani.jpg',
        country: 'India',
        tags: 'hindi, maharani, classic, folk, melodies',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bollywood-gaane-purane',
        name: 'Bollywood Gaane Purane',
        url_resolved: 'https://stream.zeno.fm/6n6ewddtad0uv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radio-city-hindi.jpg',
        country: 'India',
        tags: 'hindi, classic, retro, oldies, bollywood gaane purane, purane gaane',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-hindi-gold-radio',
        name: 'Hindi Gold Radio',
        url_resolved: 'https://stream.zeno.fm/g95zm67prfhvv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/mohammed-rafi.jpg',
        country: 'India',
        tags: 'hindi, classic, retro, oldies, hindi gold radio, gold',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-90s-once-again-radio',
        name: '90s Once Again Radio',
        url_resolved: 'https://stream.zeno.fm/rm4i9pdex3cuv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radio-mirchi-hindi.jpg',
        country: 'India',
        tags: 'hindi, classic, retro, 90s, oldies, 90sonceagainradio',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-gaane',
        name: 'Radio Gaane',
        url_resolved: 'https://stream.zeno.fm/8ty8szwpwfeuv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bollywood-hits.jpg',
        country: 'India',
        tags: 'hindi, classic, retro, radio gaane, oldies, melodies',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-nostalgic-bollywood-90s',
        name: 'Nostalgic Bollywood 90s',
        url_resolved: 'https://stream.zeno.fm/rm4i9pdex3cuv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radio-mirchi-hindi.jpg',
        country: 'India',
        tags: 'hindi, classic, retro, 90s, nostalgic bollywood 90s, oldies',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-goldy-evergreen-radio',
        name: 'Goldy Evergreen Radio',
        url_resolved: 'https://stream.zeno.fm/0ghtfp8ztm0uv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/asha-bhosle.jpg',
        country: 'India',
        tags: 'hindi, classic, retro, oldies, goldy evergreen, evergreen',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-hindi-retro-radio',
        name: 'Hindi Retro Radio',
        url_resolved: 'https://stream.zeno.fm/v2zfmxef798uv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radio-city-hindi.jpg',
        country: 'India',
        tags: 'hindi, classic, retro, oldies, hindi ratro, vintage',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-madhur-sangeet-radio',
        name: 'Madhur Sangeet Radio',
        url_resolved: 'https://drive.uber.radio/uber/bollywoodlove/icecast.audio',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/mirchi-love-hindi.jpg',
        country: 'India',
        tags: 'hindi, classic, retro, oldies, madhur sangeet, sangeet',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-divers-fm-classic',
        name: 'Divers FM Classic',
        url_resolved: 'https://drive.uber.radio/uber/bollywoodnow/icecast.audio',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bollywood-hits.jpg',
        country: 'India',
        tags: 'hindi, classic, retro, oldies, divers fm, music',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bollywood-classic-songs',
        name: 'Bollywood Classic Songs',
        url_resolved: 'https://stream.zeno.fm/v2zfmxef798uv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radio-mirchi-hindi.jpg',
        country: 'India',
        tags: 'hindi, classic, retro, oldies, bollywood classic songs',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-nev-classic',
        name: 'Radio Nev Classic',
        url_resolved: 'https://stream.zeno.fm/0zkr7x8ztm0uv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/mohammed-rafi.jpg',
        country: 'India',
        tags: 'hindi, classic, retro, oldies, radionev, classic radio',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-60s-forever-hindi',
        name: '60s Forever Hindi Radio',
        url_resolved: 'https://stream.zeno.fm/6n6ewddtad0uv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/asha-bhosle.jpg',
        country: 'India',
        tags: 'hindi, classic, retro, oldies, 60sforever, 60s',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-spice-fm-uk',
        name: 'Spice FM UK',
        url_resolved: 'https://spice988fm.radioca.st/stream',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/spice-fm.jpg',
        country: 'India',
        tags: 'spicemuk, spice, hindi, uk, radio, music',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-sangam-uk',
        name: 'Radio Sangam UK',
        url_resolved: 'http://dard.out.airtime.pro:8000/dard_a',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radio-sangam.jpg',
        country: 'India',
        tags: 'radiosangmuk, sangam, hindi, uk, radio',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-sangeet-radio-usa',
        name: 'Sangeet Radio USA',
        url_resolved: 'https://s3.citrus3.com:8236/stream',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/sangeet-radio.jpg',
        country: 'India',
        tags: 'sangeet radio usa, sangeet, hindi, usa, bollywood',
        lastcheckok: 1
    }
];

const CUSTOM_BOLLYWOOD_STATIONS = [
    {
        stationuuid: 'custom-vibesounds-hindi-gold',
        name: 'VibeSounds Hindi Gold',
        url_resolved: 'https://azuracast.vibesounds.in:8010/radio.mp3',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/mohammed-rafi.jpg',
        country: 'India',
        tags: 'bollywood, hindi, gold, classic, hits',
        lastcheckok: 1
    },
    {
        stationuuid: '33ec3f1d-b86a-45ab-a8c6-c6940ac77753',
        name: "Bollywood 2000's Radio",
        url_resolved: 'https://drive.uber.radio/uber/bollywood2000s/icecast.audio',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bollywood-hits.jpg',
        country: 'India',
        tags: 'bollywood, 2000s, hindi, hits',
        lastcheckok: 1
    },
    {
        stationuuid: '273c4a22-5a4a-11e8-b0ce-52543be04c81',
        name: 'Fnf.Fm Hindi',
        url_resolved: 'http://192.99.8.192:5032/;stream',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radio-mirchi-hindi.jpg',
        country: 'India',
        tags: 'bollywood, hindi, hits',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-non-stop-hindi-radio',
        name: 'Non Stop Hindi Radio',
        url_resolved: 'http://198.178.123.14:8216/',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/easy-96-radio.jpg',
        country: 'India',
        tags: 'bollywood, non stop, hindi, music',
        lastcheckok: 1
    },
    {
        stationuuid: '022ee200-6337-418d-b497-530fb365191e',
        name: 'Oye Radio',
        url_resolved: 'https://stream.oye.radio/listen/oye_radio/radio.mp3',
        favicon: 'https://oye.radio/wp-content/uploads/2022/07/cropped-Oye-radio-logo-270x270.png',
        country: 'Australia',
        tags: 'bollywood, desi, indian, punjabi, hits',
        lastcheckok: 1
    },
    {
        stationuuid: '79e04d78-8c37-4083-9c70-caa009f84217',
        name: 'Radio Mirchi Bay Area',
        url_resolved: 'https://playerservices.streamtheworld.com/api/livestream-redirect/SFO_HIN_PSTAAC.aac',
        favicon: 'https://static-media.streema.com/media/cache/6c/23/6c23aa893f7a781a098f50d1a56a39a4.png',
        country: 'USA',
        tags: 'bollywood, hindi, mirchi',
        lastcheckok: 1
    },
    {
        stationuuid: '15d870bb-86aa-4f97-8360-b586f71886d4',
        name: 'Radio Digital Malayali',
        url_resolved: 'https://radio.digitalmalayali.in/listen/stream/radio.mp3',
        favicon: 'https://radio.digitalmalayali.in/static/uploads/album_art.1688135987.jpg',
        country: 'India',
        tags: 'bollywood, hindi, indian, lofi, hits',
        lastcheckok: 1
    },
    {
        stationuuid: '1b9c4361-ad06-44a7-8d05-f569dda1f706',
        name: 'Radio SD 90.8 FM',
        url_resolved: 'http://uk2.internet-radio.com:8066/stream',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radio-city-hindi.jpg',
        country: 'India',
        tags: 'bollywood, hindi, talk, music',
        lastcheckok: 1
    },
    {
        stationuuid: '8e30841f-01e0-4e5a-90a7-fd629f26beb5',
        name: 'Pew Hits Desi',
        url_resolved: 'https://pewhits.duckdns.org/stream/pewhitsdesi',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bollywood-hits.jpg',
        country: 'India',
        tags: 'bollywood, desi, hindi, hits',
        lastcheckok: 1
    },
    {
        stationuuid: '961849a8-0601-11e8-ae97-52543be04c81',
        name: 'Ujala Radio',
        url_resolved: 'http://stream2.ujala.nl/stream/2/listen.mp3',
        favicon: 'https://ujala.nl/wp-content/uploads/2017/02/cropped-ujala-logo_los-180x180.png',
        country: 'Netherlands',
        tags: 'bollywood, hindi, hits',
        lastcheckok: 1
    },
    {
        stationuuid: 'df59a041-0f80-466b-b257-4f551229a771',
        name: 'BBC Asian Network',
        url_resolved: 'http://as-hls-ww-live.akamaized.net/pool_22108647/live/ww/bbc_asian_network/bbc_asian_network.isml/bbc_asian_network-audio%3d128000.norewind.m3u8',
        favicon: 'https://cdn-radiotime-logos.tunein.com/s44490q.png',
        country: 'UK',
        tags: 'bhangra, bollywood, pop, south asian music',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-funasia-1049-dallas',
        name: 'FunAsia 104.9 FM Dallas',
        url_resolved: 'http://funasia.streamguys1.com/live-1',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/red-fm.jpg',
        country: 'USA',
        tags: 'bollywood, hindi, funasia, desi, hits',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-funasia-luv-fm',
        name: 'FunAsia Luv FM',
        url_resolved: 'http://funasia.streamguys1.com/live2',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/mirchi-love-hindi.jpg',
        country: 'USA',
        tags: 'bollywood, romantic, funasia, hindi, love',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-funasia-bollywood-beats',
        name: 'FunAsia Bollywood Beats',
        url_resolved: 'http://funasia.streamguys1.com/live4',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bollywood-hits.jpg',
        country: 'USA',
        tags: 'bollywood, beats, funasia, hindi, hits',
        lastcheckok: 1
    }
];

const CUSTOM_EURO_NEWS_STATIONS = [
    {
        stationuuid: 'custom-france-info-fm',
        name: 'France Info 105.5 FM',
        url_resolved: 'https://icecast.radiofrance.fr/franceinfo-midfi.mp3',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/France_Info_logo_2016.svg/512px-France_Info_logo_2016.svg.png',
        country: 'France',
        tags: 'news, euro news, france, french, 24/7 news',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bbc-world-service-euro',
        name: 'BBC World Service Europe',
        url_resolved: 'https://stream.live.vc.bbcmedia.co.uk/bbc_world_service',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/BBC_World_Service_2022.svg/512px-BBC_World_Service_2022.svg.png',
        country: 'UK',
        tags: 'news, euro news, bbc, uk, global news',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-rai-radio1-italy',
        name: 'Rai Radio 1 News Italy',
        url_resolved: 'https://icestreaming.rai.it/1.mp3',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Rai_Radio_1_logo.svg/512px-Rai_Radio_1_logo.svg.png',
        country: 'Italy',
        tags: 'news, euro news, italy, rai, italian',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-rte-radio1-ireland',
        name: 'RTÉ Radio 1 News Ireland',
        url_resolved: 'https://icecast2.rte.ie/radio1',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/RT%C3%89_Radio_1_logo.svg/512px-RT%C3%89_Radio_1_logo.svg.png',
        country: 'Ireland',
        tags: 'news, euro news, ireland, english, rte',
        lastcheckok: 1
    }
];

const CUSTOM_BBC_UK_NEWS_STATIONS = [
    {
        stationuuid: 'custom-bbc-world-service-uk',
        name: 'BBC World Service UK',
        url_resolved: 'https://stream.live.vc.bbcmedia.co.uk/bbc_world_service',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/BBC_World_Service_2022.svg/512px-BBC_World_Service_2022.svg.png',
        country: 'UK',
        tags: 'bbc news, uk news, british, bbc, news, world service',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bbc-radio-4-news',
        name: 'BBC Radio 4 News & Speech',
        url_resolved: 'https://stream.live.vc.bbcmedia.co.uk/bbc_radio_fourfm',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/BBC_Radio_4_2022.svg/512px-BBC_Radio_4_2022.svg.png',
        country: 'UK',
        tags: 'bbc news, uk news, british, radio 4, news, talk, politics',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bbc-radio-5-live',
        name: 'BBC Radio 5 Live News & Sport',
        url_resolved: 'https://stream.live.vc.bbcmedia.co.uk/bbc_radio_five_live',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/BBC_Radio_5_Live_2022.svg/512px-BBC_Radio_5_Live_2022.svg.png',
        country: 'UK',
        tags: 'bbc news, uk news, british, 5 live, news, sport, talk',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bbc-radio-scotland-news',
        name: 'BBC Radio Scotland News',
        url_resolved: 'https://stream.live.vc.bbcmedia.co.uk/bbc_radio_scotland_fm',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/BBC_Radio_Scotland_2022.svg/512px-BBC_Radio_Scotland_2022.svg.png',
        country: 'UK',
        tags: 'bbc news, uk news, scotland, british, news, talk',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bbc-radio-wales-news',
        name: 'BBC Radio Wales News',
        url_resolved: 'https://stream.live.vc.bbcmedia.co.uk/bbc_radio_wales_fm',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/BBC_Radio_Wales_2022.svg/512px-BBC_Radio_Wales_2022.svg.png',
        country: 'UK',
        tags: 'bbc news, uk news, wales, british, news, talk',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bbc-radio-ulster-news',
        name: 'BBC Radio Ulster News',
        url_resolved: 'https://stream.live.vc.bbcmedia.co.uk/bbc_radio_ulster',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/BBC_Radio_Ulster_2022.svg/512px-BBC_Radio_Ulster_2022.svg.png',
        country: 'UK',
        tags: 'bbc news, uk news, ulster, ireland, british, news',
        lastcheckok: 1
    }
];

const CUSTOM_US_NEWS_STATIONS = [
    {
        stationuuid: 'custom-fox-news-radio-usa',
        name: 'Fox News Radio USA',
        url_resolved: 'https://live.amperwave.net/direct/foxnewsradio-foxnewsradioaac-imc?source=fnr.web',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Fox_News_Radio_logo.svg/512px-Fox_News_Radio_logo.svg.png',
        country: 'USA',
        tags: 'us news, news, english, fox news, talk, us, politics',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-wamu-news-dc',
        name: 'WAMU 88.5 FM News Washington',
        url_resolved: 'https://wamu.cdnstream1.com/wamu.mp3',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/NPR_logo.svg/512px-NPR_logo.svg.png',
        country: 'USA',
        tags: 'us news, news, english, npr, wamu, washington dc, us',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-houston-public-news',
        name: 'Houston Public Media News 88.7',
        url_resolved: 'https://stream.houstonpublicmedia.org/news-aac',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/NPR_logo.svg/512px-NPR_logo.svg.png',
        country: 'USA',
        tags: 'us news, news, english, npr, houston, texas, us',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-npr-news-usa',
        name: 'NPR News & Talk USA',
        url_resolved: 'https://npr-ice.streamguys1.com/live.mp3',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/NPR_logo.svg/512px-NPR_logo.svg.png',
        country: 'USA',
        tags: 'us news, npr, talk, american, world news, global news',
        lastcheckok: 1
    },
];

const CUSTOM_WORLD_NEWS_STATIONS = [
    {
        stationuuid: 'custom-srf-4-news-switzerland',
        name: 'SRF 4 News Switzerland',
        url_resolved: 'https://stream.srg-ssr.ch/m/srf4news/mp3_128',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/SRF_4_News_logo.svg/512px-SRF_4_News_logo.svg.png',
        country: 'Switzerland',
        tags: 'world news, global news, srf, switzerland, europe, news',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-sweden-news',
        name: 'Radio Sweden News',
        url_resolved: 'https://sverigesradio.se/topsy/direkt/sraudio/2562.mp3',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Sveriges_Radio_logo.svg/512px-Sveriges_Radio_logo.svg.png',
        country: 'Sweden',
        tags: 'world news, global news, radio sweden, sweden, news, english',
        lastcheckok: 1
    }
];

const CUSTOM_GLOBAL_POP_STATIONS = [
    {
        stationuuid: 'custom-heart-fm-uk-pop',
        name: 'Heart FM UK Pop Hits',
        url_resolved: 'https://media-ssl.musicradio.com/HeartLondon',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Heart_Radio_logo_2020.svg/512px-Heart_Radio_logo_2020.svg.png',
        country: 'UK',
        tags: 'pop, top40, heart fm, uk, global pop, hit music',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-smooth-radio-uk',
        name: 'Smooth Radio UK',
        url_resolved: 'https://media-ssl.musicradio.com/SmoothUK',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Smooth_Radio_logo_2014.svg/512px-Smooth_Radio_logo_2014.svg.png',
        country: 'UK',
        tags: 'pop, smooth, uk, relaxed, soft rock, global pop',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bbc-radio-1-uk',
        name: 'BBC Radio 1 Pop Hits UK',
        url_resolved: 'https://stream.live.vc.bbcmedia.co.uk/bbc_radio_one',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/BBC_Radio_1_2021.svg/512px-BBC_Radio_1_2021.svg.png',
        country: 'UK',
        tags: 'pop, top40, hits, uk, bbc, radio 1',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-1046-rtl-berlin-pop',
        name: '104.6 RTL Berlin Pop Hits',
        url_resolved: 'https://stream.104.6rtl.com/rtl-live/mp3-128',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/RTL_Group_logo_2021.svg/512px-RTL_Group_logo_2021.svg.png',
        country: 'Germany',
        tags: 'pop, top40, rtl, berlin, germany',
        lastcheckok: 1
    }
];

const CUSTOM_NEWS_STATIONS = [
    {
        stationuuid: 'custom-aaj-tak-radio',
        name: 'Aaj Tak Radio',
        url_resolved: 'https://feeds.intoday.in/aajtak/api/aajtakhd/master.m3u8',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/2/28/Aaj_tak_logo.png',
        country: 'India',
        tags: 'news, tv, hindi, aaj tak, aaj tak radio',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-republic-bharat-tv',
        name: 'Republic Bharat TV',
        url_resolved: 'https://streams.tangotv.in/REPUBLICBHARAT/ORIGIN/index.m3u8',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Republic_Bharat_Logo.svg/512px-Republic_Bharat_Logo.svg.png',
        country: 'India',
        tags: 'news, tv, hindi, republic bharat',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-zee-news',
        name: 'Zee News',
        url_resolved: 'https://dknttpxmr0dwf.cloudfront.net/index_57.m3u8',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Zee_News_logo.svg/512px-Zee_News_logo.svg.png',
        country: 'India',
        tags: 'news, tv, hindi, zee news',
        lastcheckok: 1
    },
    {
        stationuuid: 'dd-india',
        name: 'DD India',
        url_resolved: 'https://d2gvyg6lvauoko.cloudfront.net/230226/ddindia/chunks.m3u8',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/DD_India_logo.svg/512px-DD_India_logo.svg.png',
        country: 'India',
        tags: 'tv, doordarshan, hindi, news',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-wion-live-tv',
        name: 'WION LIVE TV',
        url_resolved: 'https://d7x8z4yuq42qn.cloudfront.net/index_3.m3u8',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/WION_Logo.svg/512px-WION_Logo.svg.png',
        country: 'India',
        tags: 'news, tv, english, wion',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-delhi-fm-gold',
        name: 'AIR Delhi FM Gold',
        url_resolved: 'https://radio.wavespb.com/live/84ad819b3f45dc08/84ad819b3f45dc08.m3u8',
        fallbackUrls: [
            'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio057/hlspbaudio05764kbps.m3u8',
            'https://air.pc.cdn.bitgravity.com/air/live/pbaudio021/chunklist.m3u8'
        ],
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'news, air, delhi, fm gold',
        lastcheckok: 1
    }
];

const CUSTOM_AIR_STATIONS = [
    {
        stationuuid: 'custom-vividh-bharati-kanpur',
        name: 'Vividh Bharati Kanpur FM',
        url_resolved: 'https://radio.wavespb.com/live/278ca8613f27411e/278ca8613f27411e.m3u8',
        fallbackUrls: [
            'https://radio.wavespb.com/live/146ed6ec6dea5a24/146ed6ec6dea5a24.m3u8',
            'https://air.pc.cdn.bitgravity.com/air/live/pbaudio001/playlist.m3u8'
        ],
        favicon: 'vividh_bharti_logo.png',
        country: 'India',
        tags: 'air, akashvani, vividh bharati, kanpur, hindi, entertainment, retro',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-rainbow-kanpur',
        name: 'AIR FM Rainbow Kanpur',
        url_resolved: 'https://radio.wavespb.com/live/c0df5324304ad39e/c0df5324304ad39e.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'air, rainbow fm, kanpur, hindi, entertainment',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-rainbow-lucknow',
        name: 'AIR FM Rainbow Lucknow',
        url_resolved: 'https://radio.wavespb.com/live/81c465a355a1ea65/81c465a355a1ea65.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'air, rainbow fm, lucknow, hindi, entertainment',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-delhi-fm-gold',
        name: 'AIR Delhi FM Gold',
        url_resolved: 'https://radio.wavespb.com/live/84ad819b3f45dc08/84ad819b3f45dc08.m3u8',
        fallbackUrls: [
            'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio057/hlspbaudio05764kbps.m3u8',
            'https://air.pc.cdn.bitgravity.com/air/live/pbaudio021/chunklist.m3u8'
        ],
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, delhi, fm gold, news, hindi',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-vividh-bharati',
        name: 'AIR Vividh Bharati',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio001/playlist.m3u8',
        fallbackUrls: ['https://radio.wavespb.com/live/146ed6ec6dea5a24/146ed6ec6dea5a24.m3u8'],
        favicon: 'vividh_bharti_logo.png',
        country: 'India',
        tags: 'air, akashvani, vividh bharati, hindi, entertainment, retro',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-rainbow-delhi',
        name: 'AIR FM Rainbow Delhi',
        url_resolved: 'https://radio.wavespb.com/live/81c465a355a1ea65/81c465a355a1ea65.m3u8',
        fallbackUrls: [
            'https://radio.wavespb.com/live/c0df5324304ad39e/c0df5324304ad39e.m3u8',
            'https://radio.wavespb.com/live/af6f533f997d4ae1/af6f533f997d4ae1.m3u8',
            'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio058/hlspbaudio05864kbps.m3u8'
        ],
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'air, rainbow fm, delhi, hindi, entertainment',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-rainbow-ranchi',
        name: 'AIR FM Rainbow Ranchi',
        url_resolved: 'https://radio.wavespb.com/live/af6f533f997d4ae1/af6f533f997d4ae1.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'air, rainbow fm, ranchi, hindi, entertainment',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-rainbow-chennai',
        name: 'AIR FM Rainbow Chennai',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio022/chunklist.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'air, rainbow fm, chennai, tamil',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-gold-chennai',
        name: 'AIR FM Gold Chennai',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio021/chunklist.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, fm gold, chennai, tamil, classics',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-chennai',
        name: 'Akashvani Chennai',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio023/hlspbaudio023_Auto.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, chennai, tamil, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-rainbow-bengaluru',
        name: 'AIR FM Rainbow Bengaluru',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio031/playlist.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'air, rainbow fm, bengaluru, kannada',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-bengaluru',
        name: 'Akashvani Bengaluru',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio030/hlspbaudio030_Auto.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, bengaluru, kannada, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-amruthavarshini-bengaluru',
        name: 'AIR Amruthavarshini Classical',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio028/hlspbaudio028_Auto.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, amruthavarshini, carnatic, classical, bengaluru',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-rainbow-hyderabad',
        name: 'AIR FM Rainbow Hyderabad',
        url_resolved: 'https://radio.wavespb.com/live/3a02c5c035815bb9/3a02c5c035815bb9.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'air, rainbow fm, hyderabad, telugu',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-hyderabad',
        name: 'Akashvani Hyderabad',
        url_resolved: 'https://radio.wavespb.com/live/1c701f7b70df2568/1c701f7b70df2568.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, hyderabad, telugu, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-hyderabad-a',
        name: 'AIR Hyderabad A',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio032/playlist.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, hyderabad, telugu, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-warangal',
        name: 'Akashvani Warangal',
        url_resolved: 'https://radio.wavespb.com/live/deae7120a205bfff/deae7120a205bfff.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'akashvani, warangal, regional, air',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-anantapur',
        name: 'Akashvani Anantapur',
        url_resolved: 'https://radio.wavespb.com/live/3bcd83926d6c3cca/3bcd83926d6c3cca.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'akashvani, anantapur, regional, air',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-nizamabad',
        name: 'Akashvani Nizamabad',
        url_resolved: 'https://radio.wavespb.com/live/5d9989b5189a8f4a/5d9989b5189a8f4a.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'akashvani, nizamabad, regional, air',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-tirupati',
        name: 'Akashvani Tirupati',
        url_resolved: 'https://radio.wavespb.com/live/1119aa26b4e9f653/1119aa26b4e9f653.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, tirupati, telugu, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-kothagudem',
        name: 'Akashvani Kothagudem',
        url_resolved: 'https://radio.wavespb.com/live/8416764ec0889597/8416764ec0889597.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, kothagudem, telugu, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-kadapa',
        name: 'Akashvani Kadapa',
        url_resolved: 'https://radio.wavespb.com/live/26ec521ec4f7c684/26ec521ec4f7c684.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, kadapa, telugu, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-visakhapatnam',
        name: 'Akashvani Visakhapatnam',
        url_resolved: 'https://radio.wavespb.com/live/8362d532bd498fd0/8362d532bd498fd0.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, visakhapatnam, telugu, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-rainbow-visakhapatnam',
        name: 'AIR FM Rainbow Visakhapatnam',
        url_resolved: 'https://radio.wavespb.com/live/147314c8aedf4389/147314c8aedf4389.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'air, rainbow, visakhapatnam, telugu, entertainment',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-markapur',
        name: 'Akashvani Markapur',
        url_resolved: 'https://radio.wavespb.com/live/b11784e3b37b7620/b11784e3b37b7620.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, markapur, telugu, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-fm-gold-kolkata',
        name: 'AIR FM Gold Kolkata',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio057/hlspbaudio05764kbps.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'bangla, air fm gold, kolkata, classics, oldies, news',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-kolkata-geetanjali',
        name: 'AIR Kolkata Geetanjali',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio055/hlspbaudio05564kbps.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'bangla, kolkata, geetanjali, air, all india radio, news, music',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-fm-rainbow-kolkata',
        name: 'Akashvani FM Rainbow Kolkata',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio058/hlspbaudio05864kbps.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'bangla, fm rainbow, kolkata, music, pop, entertainment, air',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-akashvani-maitree-kolkata',
        name: 'AIR Akashvani Maitree Kolkata',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio245/hlspbaudio24564kbps.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'bangla, maitree, kolkata, air, news, culture',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-pune',
        name: 'Akashvani Pune',
        url_resolved: 'https://radio.wavespb.com/live/39d650ca0476a1fe/39d650ca0476a1fe.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, pune, marathi, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-kolhapur',
        name: 'AIR Kolhapur',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio063/playlist.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, kolhapur, marathi, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-raagam',
        name: 'AIR Raagam Classical',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudioragam/hlspbaudioragam_Auto.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, ragam, classical, carnatic, hindustani',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-kodai-fm',
        name: 'AIR Kodai FM',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio051/chunklist.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, kodaikanal, tamil, fm rainbow',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-tamil',
        name: 'AIR Tamil Primary',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio025/playlist.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, tamil, chennai, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-nagercoil',
        name: 'AIR Nagercoil FM',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio129/chunklist.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, nagercoil, tamil, regional, fm',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-malayalam',
        name: 'AIR Malayalam Ananthapuri',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio229/playlist.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, malayalam, kerala, ananthapuri fm',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-vbs-hyderabad',
        name: 'AIR Vividh Bharati Hyderabad',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio034/playlist.m3u8',
        favicon: 'vividh_bharti_logo.png',
        country: 'India',
        tags: 'air, vividh bharati, hyderabad, hindi, telugu',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-vbs-bengaluru',
        name: 'AIR Vividh Bharati Bengaluru',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio026/hlspbaudio026_Auto.m3u8',
        favicon: 'vividh_bharti_logo.png',
        country: 'India',
        tags: 'air, vividh bharati, bengaluru, hindi, kannada',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-vbs-chennai',
        name: 'AIR Vividh Bharati Chennai',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio024/chunklist.m3u8',
        favicon: 'vividh_bharti_logo.png',
        country: 'India',
        tags: 'air, vividh bharati, chennai, hindi, tamil',
        lastcheckok: 1
    }
];

const CUSTOM_BANGLA_STATIONS = [
    {
        stationuuid: 'custom-air-kolkata-geetanjali',
        name: 'AIR Kolkata Geetanjali',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio055/hlspbaudio05564kbps.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'bangla, kolkata, geetanjali, air, all india radio, news, music',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-fm-gold-kolkata',
        name: 'AIR FM Gold Kolkata',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio057/hlspbaudio05764kbps.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'bangla, air fm gold, kolkata, classics, oldies, news',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-fm-rainbow-kolkata',
        name: 'Akashvani FM Rainbow Kolkata',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio058/hlspbaudio05864kbps.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'bangla, fm rainbow, kolkata, music, pop, entertainment',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-bangla-net',
        name: 'Radio Bangla Net',
        url_resolved: 'https://playerservices.streamtheworld.com/api/livestream-redirect/SP_R3563475_SC',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radio-bangla-net.jpg',
        country: 'India',
        tags: 'bangla, radio bangla net, music, kolkata, hits',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-akashvani-maitree-kolkata',
        name: 'AIR Akashvani Maitree Kolkata',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio245/hlspbaudio24564kbps.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'bangla, maitree, kolkata, air, news, culture',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-siliguri',
        name: 'Akashvani Siliguri',
        url_resolved: 'https://radio.wavespb.com/live/165856ba98ca031a/165856ba98ca031a.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'bangla, siliguri, akashvani, regional, news, music',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-mixify-bengali-hits',
        name: 'Mixify Bengali Hits',
        url_resolved: 'https://server.mixify.in/listen/bangla/radio.mp3',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/mixify-bengali.jpg',
        country: 'India',
        tags: 'bangla, mixify, bengali, hits, pop, classic',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-hot-now-bangla',
        name: 'Hot Now Bangla',
        url_resolved: 'https://stream.radiotreetal.com/listen',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/hot-now-bangla.jpg',
        country: 'India',
        tags: 'bangla, hot now, bengali, entertainment, music',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-bongonet-robichhaya',
        name: 'Radio BongOnet Robichhaya',
        url_resolved: 'http://radio.rudeep.ru:8000/stream',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/robichhaya.jpg',
        country: 'India',
        tags: 'bangla, rabindra sangeet, robichhaya, bengali, classic',
        lastcheckok: 1
    }
];

const CUSTOM_DJ_REMIX_STATIONS = [
    {
        stationuuid: '8a76a0d5-8d10-400a-b6eb-a7725646d314',
        name: 'MY CLUB REMIX',
        url_resolved: 'http://stream.zeno.fm/u7eee0hyzp8uv',
        favicon: 'http://zeno.fm/favicon.ico',
        country: 'India',
        tags: 'dj remix, remix, club remix, dance, party, my club remix',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-anbu-fm-hindi',
        name: 'Anbu FM Hindi',
        url_resolved: 'https://stream.zeno.fm/u7yaqq493v8uv',
        fallbackUrls: ['https://stream.zeno.fm/dfeeuq493v8uv'],
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/10/anbu-fm-hindi.jpg',
        country: 'India',
        tags: 'dj remix, remix, anbu fm hindi, hindi, dance, bollywood, party',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-manpasand',
        name: 'Radio Manpasand',
        url_resolved: 'https://c5.radioboss.fm:18125/stream',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/08/radio-manpasand-hindi.jpg',
        country: 'India',
        tags: 'dj remix, remix, radio manpasand, hindi, bollywood, dance, party',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bollywood-beyond',
        name: 'Bollywood Beyond',
        url_resolved: 'https://s6.yesstreaming.net/proxy/john1237?mp=/live',
        favicon: 'https://cdn.onlineradiobox.com/img/fblogo/8/24708.v7.png',
        country: 'India',
        tags: 'dj remix, remix, bollywood beyond, dance, party',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bollywood-workout',
        name: 'Bollywood Workout',
        url_resolved: 'https://drive.uber.radio/uber/bollywoodworkout/icecast.audio',
        favicon: 'https://manager.uber.radio/static/uploads/station/fa07c5f2-f53d-450c-93ac-db31e477db92.png',
        country: 'India',
        tags: 'dj remix, remix, workout, fitness, high energy, bollywood',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bombaybeats',
        name: 'Bombaybeats',
        url_resolved: 'https://strmreg.1.fm/bombaybeats_mobile_mp3',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/1.FM_Logo.svg/512px-1.FM_Logo.svg.png',
        country: 'India',
        tags: 'dj remix, remix, bombaybeats, 1.fm, dance, hits',
        lastcheckok: 1
    }
];

const CUSTOM_BHOJPURI_STATIONS = [
    {
        stationuuid: 'custom-radio-kesari-bhojpuri',
        name: 'Radio Kesari Bhojpuri FM',
        url_resolved: 'https://stream.zeno.fm/7yhq985hnxhvv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/easy-96-radio.jpg',
        country: 'India',
        tags: 'bhojpuri, bihar, fm, regional, hits',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-badal-bhojpuri',
        name: 'Radio Badal Bhojpuri',
        url_resolved: 'https://stream.zeno.fm/nhrtcxg09u8uv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/easy-96-radio.jpg',
        country: 'India',
        tags: 'bhojpuri, regional, folk, bihar',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-rang-bhojpuri',
        name: 'Radio Rang Bhojpuri',
        url_resolved: 'http://stream.zeno.fm/44r9x09cqchvv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/easy-96-radio.jpg',
        country: 'India',
        tags: 'bhojpuri, songs, hits, bihar',
        lastcheckok: 1
    }
];

const CUSTOM_TAMIL_STATIONS = [
    {
        stationuuid: 'custom-air-rainbow-chennai',
        name: 'AIR FM Rainbow Chennai',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio022/chunklist.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'air, rainbow fm, chennai, tamil',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-gold-chennai',
        name: 'AIR FM Gold Chennai',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio021/chunklist.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, fm gold, chennai, tamil, classics',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-chennai',
        name: 'Akashvani Chennai',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio023/hlspbaudio023_Auto.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, chennai, tamil, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-kodai-fm',
        name: 'AIR Kodai FM',
        url_resolved: 'https://radio.wavespb.com/live/eef8fc0421c2cc48/eef8fc0421c2cc48.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, kodaikanal, tamil, fm rainbow',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-tamil-primary',
        name: 'AIR Tamil Primary',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio025/playlist.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, tamil, chennai, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-nagercoil-fm',
        name: 'AIR Nagercoil FM',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio129/chunklist.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, nagercoil, tamil, regional, fm',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-vividh-bharati-chennai',
        name: 'AIR Vividh Bharati Chennai',
        url_resolved: 'https://radio.wavespb.com/live/f893db91dedcb4ab/f893db91dedcb4ab.m3u8',
        fallbackUrls: ['https://air.pc.cdn.bitgravity.com/air/live/pbaudio024/chunklist.m3u8'],
        favicon: 'vividh_bharti_logo.png',
        country: 'India',
        tags: 'air, vividh bharati, chennai, hindi, tamil',
        lastcheckok: 1
    }
];

const CUSTOM_TELUGU_STATIONS = [
    {
        stationuuid: 'custom-air-rainbow-hyderabad',
        name: 'AIR FM Rainbow Hyderabad',
        url_resolved: 'https://radio.wavespb.com/live/3a02c5c035815bb9/3a02c5c035815bb9.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'air, rainbow fm, hyderabad, telugu',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-hyderabad',
        name: 'Akashvani Hyderabad',
        url_resolved: 'https://radio.wavespb.com/live/1c701f7b70df2568/1c701f7b70df2568.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, hyderabad, telugu, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-tirupati',
        name: 'Akashvani Tirupati',
        url_resolved: 'https://radio.wavespb.com/live/1119aa26b4e9f653/1119aa26b4e9f653.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, tirupati, telugu, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-visakhapatnam',
        name: 'Akashvani Visakhapatnam',
        url_resolved: 'https://radio.wavespb.com/live/8362d532bd498fd0/8362d532bd498fd0.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, visakhapatnam, telugu, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-rainbow-visakhapatnam',
        name: 'AIR FM Rainbow Visakhapatnam',
        url_resolved: 'https://radio.wavespb.com/live/147314c8aedf4389/147314c8aedf4389.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'air, rainbow, visakhapatnam, telugu, entertainment',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-kothagudem',
        name: 'Akashvani Kothagudem',
        url_resolved: 'https://radio.wavespb.com/live/8416764ec0889597/8416764ec0889597.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, kothagudem, telugu, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-kadapa',
        name: 'Akashvani Kadapa',
        url_resolved: 'https://radio.wavespb.com/live/26ec521ec4f7c684/26ec521ec4f7c684.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, kadapa, telugu, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-markapur',
        name: 'Akashvani Markapur',
        url_resolved: 'https://radio.wavespb.com/live/b11784e3b37b7620/b11784e3b37b7620.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, markapur, telugu, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-vividh-bharati-hyderabad',
        name: 'AIR Vividh Bharati Hyderabad',
        url_resolved: 'https://radio.wavespb.com/live/89969ad91f106dde/89969ad91f106dde.m3u8',
        fallbackUrls: ['https://air.pc.cdn.bitgravity.com/air/live/pbaudio034/playlist.m3u8'],
        favicon: 'vividh_bharti_logo.png',
        country: 'India',
        tags: 'air, vividh bharati, hyderabad, hindi, telugu',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-sai-telugu',
        name: 'Radio Sai Telugu Stream',
        url_resolved: 'http://stream.radiosai.net:8020/',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/easy-96-radio.jpg',
        country: 'India',
        tags: 'telugu, devotional, spiritual, radio sai',
        lastcheckok: 1
    }
];

const CUSTOM_OTHER_LANGUAGES_STATIONS = [
    {
        stationuuid: 'custom-air-rainbow-bengaluru',
        name: 'AIR FM Rainbow Bengaluru (Kannada)',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio031/playlist.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'air, rainbow fm, bengaluru, kannada',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-bengaluru',
        name: 'Akashvani Bengaluru (Kannada)',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio030/hlspbaudio030_Auto.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, akashvani, bengaluru, kannada, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-amruthavarshini',
        name: 'AIR Amruthavarshini (Classical)',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio028/hlspbaudio028_Auto.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, amruthavarshini, carnatic, classical, kannada',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-ananthapuri-fm',
        name: 'AIR Ananthapuri FM (Malayalam)',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio229/playlist.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, ananthapuri fm, kerala, malayalam, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-manjeri-fm',
        name: 'AIR FM Manjeri (Malayalam)',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio029/hlspbaudio029_Auto.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, manjeri, malayalam, kerala, regional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-pune',
        name: 'Akashvani Pune (Marathi)',
        url_resolved: 'https://radio.wavespb.com/live/39d650ca0476a1fe/39d650ca0476a1fe.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'air, pune, marathi, regional',
        lastcheckok: 1
    }
];

// Application State
let currentStations = [];
let rawFetchedStations = [];
let blockedStationNames = [];
try {
    const rawBlocked = localStorage.getItem('fm_blocked_station_names');
    if (rawBlocked) blockedStationNames = JSON.parse(rawBlocked);
    if (!Array.isArray(blockedStationNames)) blockedStationNames = [];
} catch (e) {
    blockedStationNames = [];
}
let isBlockRadioModeActive = localStorage.getItem('fm_block_radio_mode') === 'true';
let autoScanDuration = parseInt(localStorage.getItem('fm_auto_scan_duration') || '7', 10);
if (isNaN(autoScanDuration) || autoScanDuration < 1) autoScanDuration = 7;

function isNameBlocked(stationName) {
    if (!stationName || typeof stationName !== 'string') return false;
    const targetName = stationName.trim().toLowerCase();
    if (!targetName) return false;
    return blockedStationNames.some(blocked => {
        const b = (blocked || '').trim().toLowerCase();
        return b && targetName.includes(b);
    });
}

// Default Pre-Loaded Cyber Deck Playlist (29 Curated Stations)
const DEFAULT_PLAYLIST = [
    {
        stationuuid: 'custom-vividh-bharati-kanpur',
        name: 'Vividh Bharati Kanpur FM',
        url_resolved: 'https://radio.wavespb.com/live/278ca8613f27411e/278ca8613f27411e.m3u8',
        fallbackUrls: [
            'https://radio.wavespb.com/live/146ed6ec6dea5a24/146ed6ec6dea5a24.m3u8',
            'https://air.pc.cdn.bitgravity.com/air/live/pbaudio001/playlist.m3u8'
        ],
        favicon: 'vividh_bharti_logo.png',
        country: 'India',
        tags: 'air, akashvani, vividh bharati, kanpur, hindi, entertainment, retro',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-rainbow-kanpur',
        name: 'AIR FM Rainbow Kanpur',
        url_resolved: 'https://radio.wavespb.com/live/c0df5324304ad39e/c0df5324304ad39e.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'air, rainbow fm, kanpur, hindi, entertainment',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-rainbow-lucknow',
        name: 'AIR FM Rainbow Lucknow',
        url_resolved: 'https://radio.wavespb.com/live/81c465a355a1ea65/81c465a355a1ea65.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'air, rainbow fm, lucknow, hindi, entertainment',
        lastcheckok: 1
    },
    {
        stationuuid: '6dea9436-96bd-480a-adf6-ec44038f7235',
        name: 'Radio Mirchi Lucknow',
        url_resolved: 'https://stream.zeno.fm/wgaznsmt92quv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/05/radio-mirchi-hindi-fm.jpg',
        country: 'India',
        tags: 'hindi, mirchi, lucknow, bollywood',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-anbu-fm-hindi',
        name: 'Anbu FM Hindi',
        url_resolved: 'https://stream.zeno.fm/u7yaqq493v8uv',
        fallbackUrls: ['https://stream.zeno.fm/dfeeuq493v8uv'],
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/10/anbu-fm-hindi.jpg',
        country: 'India',
        tags: 'dj remix, remix, anbu fm hindi, hindi, dance, bollywood, party',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-manpasand',
        name: 'Radio Manpasand',
        url_resolved: 'https://c5.radioboss.fm:18125/stream',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/08/radio-manpasand-hindi.jpg',
        country: 'India',
        tags: 'dj remix, remix, radio manpasand, hindi, bollywood, dance, party',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bollywood-beyond',
        name: 'Bollywood Beyond',
        url_resolved: 'https://s6.yesstreaming.net/proxy/john1237?mp=/live',
        favicon: 'https://cdn.onlineradiobox.com/img/fblogo/8/24708.v7.png',
        country: 'India',
        tags: 'dj remix, remix, bollywood beyond, dance, party',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bollywood-workout',
        name: 'Bollywood Workout',
        url_resolved: 'https://drive.uber.radio/uber/bollywoodworkout/icecast.audio',
        favicon: 'https://manager.uber.radio/static/uploads/station/fa07c5f2-f53d-450c-93ac-db31e477db92.png',
        country: 'India',
        tags: 'dj remix, remix, workout, fitness, high energy, bollywood',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bombaybeats',
        name: 'Bombaybeats',
        url_resolved: 'https://strmreg.1.fm/bombaybeats_mobile_mp3',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/1.FM_Logo.svg/512px-1.FM_Logo.svg.png',
        country: 'India',
        tags: 'dj remix, remix, bombaybeats, 1.fm, dance, hits',
        lastcheckok: 1
    },
    {
        stationuuid: '8a76a0d5-8d10-400a-b6eb-a7725646d314',
        name: 'MY CLUB REMIX',
        url_resolved: 'http://stream.zeno.fm/u7eee0hyzp8uv',
        favicon: 'http://zeno.fm/favicon.ico',
        country: 'India',
        tags: 'dj remix, club remix, dance, party',
        lastcheckok: 1
    },
    {
        stationuuid: 'e928bf7b-7de2-4447-87ec-369d1be1b9f5',
        name: 'BOLLYWOOD GAANE PURANE',
        url_resolved: 'https://stream.zeno.fm/6n6ewddtad0uv',
        favicon: 'https://mytuner.global.ssl.fastly.net/media/tvos_radios/ppqbgfej6skx.jpeg',
        country: 'India',
        tags: 'retro, oldies, bollywood gaane purane, hindi',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-classic-radio-bhakti-sangeet',
        name: 'CLASSIC RADIO BHAKTI SANGEET',
        url_resolved: 'http://ibadat.out.airtime.pro:8000/ibadat_a',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'classic radio bhakti sangeet, bhakti, sangeet, devotional, bhajan, classic',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bhakti-world-hanuman',
        name: 'BHAKTI WORLD - HANUMAN',
        url_resolved: 'http://2bhanuman.out.airtime.pro:8000/2bhanuman_a',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'bhakti, hanuman, devotional, hindi',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bhakti-world-krishna',
        name: 'BHAKTI WORLD - KRISHNA',
        url_resolved: 'http://millenniumhits.out.airtime.pro:8000/millenniumhits_a',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'bhakti, krishna, sangeet, hindi',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-2b-radio-sangam-shiva',
        name: '2B! RADIO SANGAM SHIVA',
        url_resolved: 'http://hot.out.airtime.pro:8000/hot_a',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'bhakti, shiva, sangam, spiritual',
        lastcheckok: 1
    },
    {
        stationuuid: '354a6477-586d-42f9-9d17-b89631882f0c',
        name: 'RADIO GAANA',
        url_resolved: 'https://sp14.instainternet.com/8044/stream',
        favicon: 'https://radiohotstar.com/logo2.png',
        country: 'India',
        tags: 'hindi, bollywood, music, gaana, hits',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-gazal-radio-london',
        name: 'GAZAL RADIO LONDON',
        url_resolved: 'https://streaming.webhostnepal.com/8018/stream',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/10/gazal-radio-london-uk.png',
        country: 'India',
        tags: 'ghazal, gazal, hindi, poetry, classic',
        lastcheckok: 1
    },
    {
        stationuuid: '333d99b7-cbe5-4555-b372-eef02f1658f0',
        name: 'Rocker Radio Geetmala',
        url_resolved: 'https://stream.zeno.fm/du9443htcfhvv',
        favicon: 'https://zeno.fm/static/icons/apple-icon-120x120.png',
        country: 'India',
        tags: 'geetmala, retro, hindi, bollywood',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-vividh-bharati',
        name: 'VIVIDH BHARATI AIR',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio001/playlist.m3u8',
        favicon: 'vividh_bharti_logo.png',
        country: 'India',
        tags: 'hindi, vividh bharati, air, bollywood, oldies',
        lastcheckok: 1
    },
    {
        stationuuid: 'f93276cc-5c5d-4000-8587-2b7a3b89ec9c',
        name: 'INDIANLINKRADIO',
        url_resolved: 'https://indianlink1.radioca.st/;',
        favicon: 'https://radiosindia.com/images/indianlinkradio.jpg',
        country: 'India',
        tags: 'indianlink, hindi, radio',
        lastcheckok: 1
    },
    {
        stationuuid: '5b7687b7-7bef-40ac-b854-81a89c011610',
        name: 'DIVERSE FM',
        url_resolved: 'https://carol.epichosts.co.uk:8570/;',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/05/diverse-fm-hindi.jpg',
        country: 'India',
        tags: 'hindi, radio, music, diverse fm',
        lastcheckok: 1
    },
    {
        stationuuid: '7b130d03-6142-4de2-85db-a821b5949468',
        name: 'LATAMANGESHKARRADIO',
        url_resolved: 'https://stream.zeno.fm/87xam8pf7tzuv',
        favicon: 'https://radiosindia.com/images/latamangeshkarradio.jpg',
        country: 'India',
        tags: 'singer, lata mangeshkar, hindi, retro',
        lastcheckok: 1
    },
    {
        stationuuid: '6124c9b3-024c-4650-9c68-a5de9a7d89eb',
        name: 'HITS OF LATA MANGESHKAR',
        url_resolved: 'http://stream.zeno.fm/g95zm67prfhvv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/asha-bhosle.jpg',
        country: 'India',
        tags: 'bollywood,desi,hindi,indian,lata mangeshkar',
        lastcheckok: 1
    },
    {
        stationuuid: '62a5bcf1-ebc5-4cb6-afeb-d40ac4195ab3',
        name: 'HITS OF KISHOR KUMAR',
        url_resolved: 'http://stream.zeno.fm/pg6rqp8ztm0uv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/mohammed-rafi.jpg',
        country: 'India',
        tags: 'singer, kishor kumar, hindi, classics, retro',
        lastcheckok: 1
    },
    {
        stationuuid: '37b729d1-4e04-4a51-aea8-f5f517a3d469',
        name: 'KISHORE KUMAR RADIO',
        url_resolved: 'https://stream.zeno.fm/0ghtfp8ztm0uv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/mohammed-rafi.jpg',
        country: 'India',
        tags: 'singer, kishore kumar, hindi, classics, retro, oldies',
        lastcheckok: 1
    },
    {
        stationuuid: '24b4b919-ea81-4e48-8682-ba0fdf9e3a46',
        name: 'GOLDY MUKESH RADIO',
        url_resolved: 'https://stream.zeno.fm/t39watus1p8uv',
        favicon: 'https://zeno.fm/static/icons/apple-icon-120x120.png',
        country: 'India',
        tags: 'bollywood,mukesh,oldies,classics,goldy',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-wion-live-tv',
        name: 'WION LIVE TV',
        url_resolved: 'https://d7x8z4yuq42qn.cloudfront.net/index_3.m3u8',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/WION_Logo.svg/512px-WION_Logo.svg.png',
        country: 'India',
        tags: 'news, tv, english, wion, live tv',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-fm-gold-kolkata',
        name: 'AIR FM GOLD KOLKATA',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio057/hlspbaudio05764kbps.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'bangla, air fm gold, kolkata, classics, oldies, news',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-fm-rainbow-kolkata',
        name: 'AKASHVANI FM RAINBOW KOLKATA',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio058/hlspbaudio05864kbps.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'bangla, fm rainbow, kolkata, music, pop, entertainment',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-bangla-net',
        name: 'RADIO BANGLA NET',
        url_resolved: 'https://playerservices.streamtheworld.com/api/livestream-redirect/SP_R3563475_SC',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/radio-bangla-net.jpg',
        country: 'India',
        tags: 'bangla, radio bangla net, music, kolkata, hits',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-akashvani-maitree-kolkata',
        name: 'AIR AKASHVANI MAITREE KOLKATA',
        url_resolved: 'https://airhlspush.pc.cdn.bitgravity.com/httppush/hlspbaudio245/hlspbaudio24564kbps.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'bangla, maitree, kolkata, air, news, culture',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-akashvani-siliguri',
        name: 'AKASHVANI SILIGURI',
        url_resolved: 'https://radio.wavespb.com/live/165856ba98ca031a/165856ba98ca031a.m3u8',
        favicon: 'air_akashvani_logo.jpg',
        country: 'India',
        tags: 'bangla, siliguri, akashvani, regional, news, music',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-mixify-bengali-hits',
        name: 'MIXIFY BENGALI HITS',
        url_resolved: 'https://server.mixify.in/listen/bangla/radio.mp3',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/mixify-bengali.jpg',
        country: 'India',
        tags: 'bangla, mixify, bengali, hits, pop, classic',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-hot-now-bangla',
        name: 'HOT NOW BANGLA',
        url_resolved: 'https://stream.radiotreetal.com/listen',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/hot-now-bangla.jpg',
        country: 'India',
        tags: 'bangla, hot now, bengali, entertainment, music',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-bongonet-robichhaya',
        name: 'RADIO BONGONET ROBICHHAYA',
        url_resolved: 'http://radio.rudeep.ru:8000/stream',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/robichhaya.jpg',
        country: 'India',
        tags: 'bangla, rabindra sangeet, robichhaya, bengali, classic',
        lastcheckok: 1
    }
];

function isDeprecatedBuiltInStreamUrl(url) {
    if (!url || typeof url !== 'string') return false;
    return /airhlspush\.pc\.cdn\.bitgravity\.com\/httppush\/hlspbaudio0(?:0[2-9]|1[0-8]|20|25|32)\//i.test(url)
        || /air\.pc\.cdn\.bitgravity\.com\/air\/live\/pbaudio(?:138|164|233|251|252|300)\//i.test(url)
        || /surfernetwork\.com\/.*\?zt=/i.test(url);
}

function isBrokenCustomLogoUrl(url) {
    if (!url || typeof url !== 'string') return true;
    const trimmed = url.trim();
    if (!trimmed) return true;
    return isDefaultLogo(trimmed)
        || trimmed.includes('512px-All_India_Radio_logo.svg.png')
        || trimmed.includes('/2023/06/bollywood-beyond.jpg')
        || trimmed.includes('/2023/06/bollywood-workout.jpg');
}

function repairPlaylistLogos(playlist) {
    if (!Array.isArray(playlist)) return [];
    const referenceCatalog = [
        ...CUSTOM_SINGER_STATIONS,
        ...CUSTOM_GHAZAL_STATIONS,
        ...CUSTOM_PUNJABI_STATIONS,
        ...CUSTOM_BHAKTI_STATIONS,
        ...CUSTOM_HINDI_STATIONS,
        ...CUSTOM_BOLLYWOOD_STATIONS,
        ...CUSTOM_EURO_NEWS_STATIONS,
        ...CUSTOM_BBC_UK_NEWS_STATIONS,
        ...CUSTOM_US_NEWS_STATIONS,
        ...CUSTOM_WORLD_NEWS_STATIONS,
        ...CUSTOM_GLOBAL_POP_STATIONS,
        ...CUSTOM_NEWS_STATIONS,
        ...CUSTOM_AIR_STATIONS,
        ...CUSTOM_BANGLA_STATIONS,
        ...CUSTOM_DJ_REMIX_STATIONS,
        ...CUSTOM_BHOJPURI_STATIONS,
        ...CUSTOM_TAMIL_STATIONS,
        ...CUSTOM_TELUGU_STATIONS,
        ...CUSTOM_OTHER_LANGUAGES_STATIONS,
        ...DEFAULT_PLAYLIST
    ];

    let changed = false;
    const repaired = playlist.map(station => {
        if (!station) return station;
        const normName = (station.name || '').trim().toLowerCase();
        const streamUrl = (station.url_resolved || station.url || '').trim().toLowerCase();
        const match = referenceCatalog.find(ref =>
            (ref.stationuuid && station.stationuuid && ref.stationuuid === station.stationuuid) ||
            (streamUrl && (ref.url_resolved || ref.url || '').trim().toLowerCase() === streamUrl) ||
            (normName && (ref.name || '').trim().toLowerCase() === normName)
        );

        let updated = station;
        const currentFav = station.favicon || '';
        const brandLogo = getStationBrandLogo(station.name);
        if (brandLogo) {
            if (currentFav !== brandLogo) {
                updated = { ...updated, favicon: brandLogo };
                changed = true;
            }
        } else if (isBrokenCustomLogoUrl(currentFav)) {
            const nextFav = (match && !isBrokenCustomLogoUrl(match.favicon)) ? match.favicon : '';
            if (nextFav !== currentFav) {
                updated = { ...updated, favicon: nextFav };
                changed = true;
            }
        }

        const currentUrl = station.url_resolved || station.url || '';
        const shouldSyncBuiltInStream = Boolean(
            match &&
            match.url_resolved &&
            (isDeprecatedBuiltInStreamUrl(currentUrl) ||
                (station.stationuuid && String(station.stationuuid).startsWith('custom-') && match.url_resolved !== currentUrl))
        );
        if (shouldSyncBuiltInStream) {
            updated = {
                ...updated,
                url_resolved: match.url_resolved,
                fallbackUrls: Array.isArray(match.fallbackUrls) ? [...match.fallbackUrls] : undefined,
                corsRestricted: Boolean(match.corsRestricted)
            };
            changed = true;
        } else if (match && Array.isArray(match.fallbackUrls) && !Array.isArray(updated.fallbackUrls)) {
            updated = {
                ...updated,
                fallbackUrls: [...match.fallbackUrls]
            };
            changed = true;
        }

        return updated;
    });

    if (changed) {
        try {
            localStorage.setItem('fm_playlist', JSON.stringify(repaired));
        } catch (e) {}
    }
    return repaired;
}

function getInitialPlaylist() {
    let saved = null;
    try {
        const raw = localStorage.getItem('fm_playlist');
        if (raw) saved = JSON.parse(raw);
    } catch (e) {
        saved = null;
    }

    const hasSyncedDefault = localStorage.getItem('fm_playlist_v5_kanpur_lucknow_synced');
    if (!hasSyncedDefault || !Array.isArray(saved) || saved.length === 0) {
        const existingList = Array.isArray(saved) ? saved : [];
        const extraStations = existingList.filter(s => 
            !DEFAULT_PLAYLIST.some(ds => ds.stationuuid === s.stationuuid || ds.name.trim().toLowerCase() === (s.name || '').trim().toLowerCase())
        );
        const merged = repairPlaylistLogos([...DEFAULT_PLAYLIST, ...extraStations]);
        localStorage.setItem('fm_playlist', JSON.stringify(merged));
        localStorage.setItem('fm_playlist_v5_kanpur_lucknow_synced', 'true');
        return merged;
    }

    return repairPlaylistLogos(saved);
}

function isPermanentlyExcludedStation(station) {
    if (!station) return true;
    const name = (station.name || '').toLowerCase();
    const tags = (station.tags || '').toLowerCase();
    const country = (station.country || '').toLowerCase();
    const uuid = (station.stationuuid || '').toLowerCase();
    const streamUrl = (station.url_resolved || station.url || '').toLowerCase();
    if (name.includes('jesus') || tags.includes('jesus')) return true;
    if (name.includes('dd news') || name.includes('dd national')) return true;
    if (uuid === 'custom-air-news-247' || /air\s*news\s*24\s*[/x]?\s*7/i.test(name)) return true;
    if (
        uuid === '9a60d09a-a363-4764-90d9-52e7608cc7f9'
        || streamUrl.includes('84h97t3ewg0uv')
        || /my\s*radio\s*dj/i.test(name)
        || /my\s*radio\s*dj/i.test(tags)
    ) return true;
    if (/pakistan/i.test(name) || /pakistan/i.test(tags) || /pakistan/i.test(country)) return true;
    if (/briti+sh\s*india/i.test(name) || /briti+sh\s*india/i.test(tags)) return true;
    if (
        uuid === 'custom-air-delhi-indraprastha'
        || uuid === 'custom-air-gold-mumbai'
        || uuid === 'custom-akashvani-mumbai'
        || uuid === 'custom-akashvani-asmita-mumbai'
        || /indraprasth/i.test(name)
        || /fm\s*gold\s*mumbai/i.test(name)
        || /asmita\s*mumbai/i.test(name)
        || /akash\s*[vw]ani\s*mumbai/i.test(name)
    ) return true;
    return false;
}

let currentPlaylist = getInitialPlaylist().filter(s => !isPermanentlyExcludedStation(s));
let currentStationIndex = -1;
let currentSource = 'search';
let currentMode = 'India';
let isMuted = false;
let lastVolume = 30;
let isHDEQEnabled = false;
let isDJBoostEnabled = false;
let is3DSurroundEnabled = false;
let isVolBoostEnabled = true;
let isSmartScanning = false;
let smartScanTimeout = null;
let playCheckTimeout = null;
let queueTickerInterval = null;
let showingNextInQueue = true;
let lastQuery = '';
let lastCountry = '';
let lastTag = '';
let wakeLock = null;
let consecutiveErrors = 0;
let sleepTimerId = null;
let currentVolumeLevel = 30;

// Web Audio API Audio Engine (High-Output Sound Effect Boost Pipeline)
let audioCtx = null;
let sourceNode = null;
let masterGainNode = null;
let masterLimiterNode = null;
let djBassFilter = null;
let eqHdTrebleFilter = null;
let eqHdMidFilter = null;
let surroundDelayNode = null;
let surroundFeedbackGain = null;

function initAudioEngine() {
    if (audioCtx) return;
    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;

        audioCtx = new AudioContextClass();
        lastAudioCtxState = audioCtx.state || '';
        audioCtx.addEventListener('statechange', () => {
            const prevState = lastAudioCtxState;
            const nextState = audioCtx ? audioCtx.state : '';
            lastAudioCtxState = nextState;

            if (nextState === 'interrupted') {
                if (isRadioDesiredOn) {
                    pauseForExternalMedia();
                }
            } else if (prevState === 'interrupted' && nextState !== 'interrupted') {
                if (isRadioDesiredOn && isPausedByExternalMedia) {
                    resumeRadioAfterExternalMedia('audiocontext-resumed');
                }
            } else if (nextState === 'suspended' && isRadioDesiredOn && !isPausedByExternalMedia && audioPlayer && !audioPlayer.paused) {
                audioCtx.resume().catch(() => {});
            }
        });

        // 1. Media Element Source Node
        sourceNode = audioCtx.createMediaElementSource(audioPlayer);

        // 2. DJ Boost Node: Low-shelf filter (+8.0 dB = +80% low frequency amplitude boost @ 120Hz)
        djBassFilter = audioCtx.createBiquadFilter();
        djBassFilter.type = 'lowshelf';
        djBassFilter.frequency.value = 120;
        djBassFilter.gain.value = 0;

        // 3. HD / EQ Nodes: High-shelf filter (+8.0 dB treble shelf) & Peaking filter (+4.5 dB clarity)
        eqHdTrebleFilter = audioCtx.createBiquadFilter();
        eqHdTrebleFilter.type = 'highshelf';
        eqHdTrebleFilter.frequency.value = 3200;
        eqHdTrebleFilter.gain.value = 0;

        eqHdMidFilter = audioCtx.createBiquadFilter();
        eqHdMidFilter.type = 'peaking';
        eqHdMidFilter.frequency.value = 1800;
        eqHdMidFilter.Q.value = 1.2;
        eqHdMidFilter.gain.value = 0;

        // 4. 3D Surround Nodes: Spatial Delay line (+80% soundstage width / depth)
        surroundDelayNode = audioCtx.createDelay();
        surroundDelayNode.delayTime.value = 0.025; // 25ms 3D separation

        surroundFeedbackGain = audioCtx.createGain();
        surroundFeedbackGain.gain.value = 0;

        // 5. Master Gain Node (2.2x Output Boost when Vol-Boost is checked) + Soft Limiter
        masterGainNode = audioCtx.createGain();
        masterGainNode.gain.value = isVolBoostEnabled ? (currentVolumeLevel / 100) * 2.2 : (currentVolumeLevel / 100);

        masterLimiterNode = audioCtx.createDynamicsCompressor();
        masterLimiterNode.threshold.value = -3;
        masterLimiterNode.knee.value = 6;
        masterLimiterNode.ratio.value = 12;
        masterLimiterNode.attack.value = 0.003;
        masterLimiterNode.release.value = 0.15;

        // Connect Processing Graph:
        // source -> djBass -> eqHdTreble -> eqHdMid -> masterGain -> limiter -> destination
        sourceNode.connect(djBassFilter);
        djBassFilter.connect(eqHdTrebleFilter);
        eqHdTrebleFilter.connect(eqHdMidFilter);
        eqHdMidFilter.connect(masterGainNode);

        // Parallel 3D Surround Spatial Routing
        eqHdMidFilter.connect(surroundDelayNode);
        surroundDelayNode.connect(surroundFeedbackGain);
        surroundFeedbackGain.connect(masterGainNode);

        masterGainNode.connect(masterLimiterNode);
        masterLimiterNode.connect(audioCtx.destination);

        // Ensure HTML5 audio element stays at unity volume so Web Audio gain controls full range
        audioPlayer.volume = 1.0;
    } catch (err) {
        console.warn('Web Audio Engine init note:', err);
    }
}

let userHasInteracted = false;
function isMobilePlaybackEnvironment() {
    const ua = navigator.userAgent || '';
    const isMobileUa = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
    const isIPadOs = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    const isTouchCoarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches && window.innerWidth <= 1024;
    return Boolean(isMobileUa || isIPadOs || isTouchCoarse);
}

function needsWebAudioPipeline() {
    if (audioCtx) return true;
    if (isHDEQEnabled || isDJBoostEnabled || is3DSurroundEnabled) return true;
    if (isMobilePlaybackEnvironment()) {
        // Keep mobile playback on native <audio> hardware pipeline by default so minimizing / screen-off never suspends AudioContext
        return false;
    }
    const baseGain = (currentVolumeLevel / 100);
    const targetGain = isVolBoostEnabled ? baseGain * 2.2 : baseGain;
    return targetGain > 1.02;
}

function markUserInteraction() {
    userHasInteracted = true;
    ensureAudioContextResumed();
    applyAudioFXSettings();
    if (!needsWebAudioPipeline() || (audioCtx && audioCtx.state === 'running')) {
        ['click', 'touchend', 'keydown'].forEach(evt => {
            document.removeEventListener(evt, markUserInteraction, true);
        });
    }
}
['click', 'touchend', 'keydown'].forEach(evt => {
    document.addEventListener(evt, markUserInteraction, { capture: true });
});

function ensureAudioContextResumed() {
    if (!userHasInteracted) return;
    if (audioCtx || needsWebAudioPipeline()) {
        initAudioEngine();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
    }
}

function applyAudioFXSettings() {
    if (userHasInteracted) {
        ensureAudioContextResumed();
    }
    const currTime = audioCtx ? audioCtx.currentTime : 0;

    // 1. Master Volume & Vol-Boost (2.2x Gain Boost with Limiter when Vol-Boost is active)
    let baseGain = (currentVolumeLevel / 100);
    let targetGain = isVolBoostEnabled ? baseGain * 2.2 : baseGain;

    if (masterGainNode && audioCtx) {
        if (audioPlayer.volume !== 1.0) {
            audioPlayer.volume = 1.0;
        }
        masterGainNode.gain.setTargetAtTime(targetGain, currTime, 0.05);
    } else {
        // Fallback for HTML5 audio volume
        audioPlayer.volume = Math.min(1.0, targetGain);
    }

    // 2. DJ Boost (+80% Bass Punch = +8.0 dB Low Shelf Filter)
    if (djBassFilter && audioCtx) {
        const bassDb = isDJBoostEnabled ? 8.0 : 0.0;
        djBassFilter.gain.setTargetAtTime(bassDb, currTime, 0.05);
    }

    // 3. HD / EQ (+80% Sound Clarity = +8.0 dB Treble Shelf & +4.5 dB Mid Clarity)
    if (eqHdTrebleFilter && eqHdMidFilter && audioCtx) {
        const trebleDb = isHDEQEnabled ? 8.0 : 0.0;
        const midDb = isHDEQEnabled ? 4.5 : 0.0;
        eqHdTrebleFilter.gain.setTargetAtTime(trebleDb, currTime, 0.05);
        eqHdMidFilter.gain.setTargetAtTime(midDb, currTime, 0.05);
    }

    // 4. 3D Surround (+80% Spatial soundstage depth / width)
    if (surroundFeedbackGain && audioCtx) {
        const surroundVal = is3DSurroundEnabled ? 0.80 : 0.0;
        surroundFeedbackGain.gain.setTargetAtTime(surroundVal, currTime, 0.05);
    }
}

// DOM Elements
const audioPlayer = document.getElementById('audio-player');
let hlsInstance = null;
let activePlaybackToken = 0;
let activeStreamFallbackHandler = null;
let suppressPauseStatus = false;
let isRadioDesiredOn = false;
let isPausedByExternalMedia = false;
let externalPauseTimestamp = 0;
let isExplicitMediaSessionPause = false;
let isSwitchingStation = false;
let isResumingFromInterruption = false;
let lastAudioCtxState = '';
let resumeInterruptionDebounceTimer = null;
let lastAutoResumeAttemptTs = 0;
const activeExternalInPageMedia = new Set();
let backgroundListenersInitialized = false;
const stationsGrid = document.getElementById('stations-grid');
const searchInput = document.getElementById('station-search');
const searchBtn = document.getElementById('search-btn');
const clearSearchBtn = document.getElementById('clear-search-btn');
const modeToggleBtn = document.getElementById('mode-toggle-btn');
const modeToggleText = document.getElementById('mode-toggle-text');
const modeToggleIcon = document.getElementById('mode-toggle-icon');
const categoriesBar = document.getElementById('categories-bar');
const indiaCats = document.getElementById('india-cats');
const globalCats = document.getElementById('global-cats');
const catButtons = document.querySelectorAll('.cat-btn');
const playPauseBtn = document.getElementById('play-pause-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const playerStatus = document.getElementById('player-status');
const currentStationName = document.getElementById('current-station-name');
const currentStationMeta = document.getElementById('current-station-meta');
const currentStationImg = document.getElementById('current-station-info-img');
const addToPlaylistBtn = document.getElementById('add-to-playlist-btn');
const resultsCount = document.getElementById('results-count');
const mainLoader = document.getElementById('main-loader');
const nowPlayingCard = document.querySelector('.now-playing-card');
const quickControlsToggle = document.getElementById('quick-controls-toggle');
const quickControlsMenu = document.getElementById('quick-controls-menu');
const tabRefreshBtn = document.getElementById('tab-refresh-btn');
const themeToggle = document.getElementById('theme-toggle');
const themeLabel = document.getElementById('theme-label');
const playlistDeleteToggle = document.getElementById('playlist-delete-toggle');
const playlistDeleteLabel = document.getElementById('playlist-delete-label');
const eqHdBtn = document.getElementById('eq-hd-btn');
const djBoostBtn = document.getElementById('dj-boost-btn');
const surround3dBtn = document.getElementById('3d-surround-btn');
const volBoostCheck = document.getElementById('vol-boost-check-input');
const smartAutoScanBtn = document.getElementById('smart-auto-scan-btn');

const mainTabs = document.querySelectorAll('.tab-btn:not(.action-btn)');
const views = {
    discovery: document.getElementById('discovery-view'),
    playlist: document.getElementById('playlist-view')
};
const quickPlaylistList = document.getElementById('quick-playlist-list');
const fullPlaylistList = document.getElementById('full-playlist-list');
const playlistCountBadge = document.getElementById('playlist-count-badge');
const quickFavCount = document.getElementById('quick-fav-count');

const sleepTimerSelect = document.getElementById('sleep-timer-select');
const timerBadge = document.getElementById('timer-badge');
const gridViewBtn = document.getElementById('grid-view-btn');
const listViewBtn = document.getElementById('list-view-btn');

// Hero Volume Drag Overlay DOM Elements & State
const heroVolOverlay = document.getElementById('hero-volume-overlay');
const heroVolText = document.getElementById('hero-volume-text');
const heroVolLabel = document.getElementById('hero-volume-label');
const appMuteIndicator = document.getElementById('app-mute-indicator');

let isDraggingHeroVol = false;
let volDragStartX = 0;
let volDragStartValue = 30;
let volHudTimeout = null;
let isIntroSplashDismissed = false;
let pendingStartFromIntroSplash = false;

function scheduleHeroVolumeHide(delayMs = 1200) {
    clearTimeout(volHudTimeout);
    volHudTimeout = setTimeout(() => {
        if (!isDraggingHeroVol && heroVolOverlay) {
            heroVolOverlay.classList.remove('hud-active');
            if (currentVolumeLevel > 0) {
                heroVolOverlay.classList.remove('visible');
            }
        }
    }, delayMs);
}

function syncVolumeMuteUIState(level) {
    const isZero = level <= 0;
    isMuted = isZero;
    if (heroVolOverlay) {
        heroVolOverlay.classList.toggle('is-muted', isZero);
        if (isZero) {
            clearTimeout(volHudTimeout);
            heroVolOverlay.classList.add('visible');
        }
    }
    if (heroVolLabel) {
        heroVolLabel.textContent = isZero ? 'MUTED' : 'VOLUME';
    }
    if (appMuteIndicator) {
        appMuteIndicator.classList.toggle('visible', isZero);
    }
}

function showHeroVolumeHUD(value) {
    if (!heroVolOverlay || !heroVolText) return;
    heroVolText.textContent = `${value}`;
    syncVolumeMuteUIState(value);
    heroVolOverlay.classList.add('visible', 'hud-active');
    scheduleHeroVolumeHide(1200);
}

function setupHeroVolumeDrag() {
    const heroSec = document.getElementById('hero-section') || document.querySelector('.hero-section');
    if (!heroSec) return;

    let volDragStartY = 0;
    let scrollStartTop = 0;
    let dragDirectionLocked = null; // 'horizontal' | 'vertical' | null
    let didHeroDrag = false;
    let suppressHeroDockTapUntil = 0;

    // Mouse Drag
    heroSec.addEventListener('mousedown', (e) => {
        if (e.target.closest('button, input, a, label, .fav-heart-btn')) {
            return;
        }
        isDraggingHeroVol = true;
        dragDirectionLocked = null;
        didHeroDrag = false;
        volDragStartX = e.clientX;
        volDragStartY = e.clientY;
        scrollStartTop = window.scrollY || window.pageYOffset || document.documentElement.scrollTop;
        volDragStartValue = currentVolumeLevel;
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDraggingHeroVol) return;

        const deltaX = e.clientX - volDragStartX;
        const deltaY = e.clientY - volDragStartY;

        if (!dragDirectionLocked) {
            if (Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8) {
                didHeroDrag = true;
                if (Math.abs(deltaX) >= Math.abs(deltaY)) {
                    dragDirectionLocked = 'horizontal';
                    if (heroSec) heroSec.classList.add('is-dragging-vol');
                    updateVolume(volDragStartValue, true);
                } else {
                    dragDirectionLocked = 'vertical';
                }
            }
        }

        if (dragDirectionLocked === 'horizontal') {
            e.preventDefault();
            const volChange = Math.round(deltaX * 0.35);
            let newVol = Math.min(100, Math.max(0, volDragStartValue + volChange));
            updateVolume(newVol, true);
        } else if (dragDirectionLocked === 'vertical') {
            window.scrollTo(0, scrollStartTop - deltaY);
        }
    });

    const scheduleHideVolHud = () => scheduleHeroVolumeHide(1000);

    document.addEventListener('mouseup', () => {
        if (isDraggingHeroVol) {
            if (didHeroDrag) {
                suppressHeroDockTapUntil = Date.now() + 260;
            }
            isDraggingHeroVol = false;
            dragDirectionLocked = null;
            if (heroSec) heroSec.classList.remove('is-dragging-vol');
            scheduleHideVolHud();
        }
    });

    // Touch Drag
    heroSec.addEventListener('touchstart', (e) => {
        if (e.target.closest('button, input, a, label, .fav-heart-btn')) {
            return;
        }
        if (e.touches.length === 1) {
            isDraggingHeroVol = true;
            dragDirectionLocked = null;
            didHeroDrag = false;
            volDragStartX = e.touches[0].clientX;
            volDragStartY = e.touches[0].clientY;
            volDragStartValue = currentVolumeLevel;
        }
    }, { passive: true });

    heroSec.addEventListener('touchmove', (e) => {
        if (!isDraggingHeroVol || e.touches.length !== 1) return;
        const currentX = e.touches[0].clientX;
        const currentY = e.touches[0].clientY;
        const deltaX = currentX - volDragStartX;
        const deltaY = currentY - volDragStartY;

        if (!dragDirectionLocked) {
            if (Math.abs(deltaX) > 6 || Math.abs(deltaY) > 6) {
                didHeroDrag = true;
                if (Math.abs(deltaX) >= Math.abs(deltaY)) {
                    dragDirectionLocked = 'horizontal';
                    if (heroSec) heroSec.classList.add('is-dragging-vol');
                    updateVolume(volDragStartValue, true);
                } else {
                    dragDirectionLocked = 'vertical';
                }
            }
        }

        if (dragDirectionLocked === 'horizontal') {
            if (e.cancelable) e.preventDefault();
            const volChange = Math.round(deltaX * 0.35);
            let newVol = Math.min(100, Math.max(0, volDragStartValue + volChange));
            updateVolume(newVol, true);
        }
    }, { passive: false });

    const endTouch = () => {
        if (isDraggingHeroVol) {
            if (didHeroDrag) {
                suppressHeroDockTapUntil = Date.now() + 260;
            }
            isDraggingHeroVol = false;
            dragDirectionLocked = null;
            if (heroSec) heroSec.classList.remove('is-dragging-vol');
            scheduleHideVolHud();
        }
    };

    heroSec.addEventListener('touchend', endTouch);
    heroSec.addEventListener('touchcancel', endTouch);

    // Clean stationary tap on the docked mobile portrait radio bar scrolls back to full deck
    heroSec.addEventListener('click', (e) => {
        if (!document.body.classList.contains('mobile-portrait-hero-docked')) return;
        if (Date.now() < suppressHeroDockTapUntil) return;
        if (e.target.closest('button, input, a, label, .fav-heart-btn')) return;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

let stationMarqueeRafId = null;
let lastMarqueeStateKey = '';

function ensureStationNameTrackNodes(h1) {
    if (!h1) return null;
    let track = h1.querySelector('.station-name-marquee-track');
    if (!track) {
        const text = (h1.textContent || 'Choose a Station').trim();
        h1.textContent = '';
        track = document.createElement('span');
        track.className = 'station-name-marquee-track';
        const copy1 = document.createElement('span');
        copy1.className = 'station-name-copy';
        copy1.textContent = text;
        track.appendChild(copy1);
        h1.appendChild(track);
    } else {
        const copies = track.querySelectorAll('.station-name-copy');
        for (let i = 1; i < copies.length; i++) {
            copies[i].remove();
        }
    }
    return track;
}

function setStationNameDisplay(name) {
    if (!currentStationName) return;
    const track = ensureStationNameTrackNodes(currentStationName);
    if (!track) return;
    const copy = track.querySelector('.station-name-copy');
    if (copy) {
        copy.textContent = name;
    }
    lastMarqueeStateKey = '';
    scheduleStationNameMarqueeCheck();
}

function updateStationNameMarquee() {
    if (!currentStationName) return;
    const categoriesNavEl = document.getElementById('categories-nav');
    const categoriesNavVisible = Boolean(categoriesNavEl && categoriesNavEl.getBoundingClientRect().height > 0);
    const isDockedBelowCategories = document.body.classList.contains('mobile-portrait-hero-docked') && isMobilePortraitHeroDocked && categoriesNavVisible;
    if (!isDockedBelowCategories || document.body.classList.contains('is-fullscreen')) {
        lastMarqueeStateKey = '';
        currentStationName.classList.remove('is-marquee');
        currentStationName.style.removeProperty('--station-marquee-duration');
        currentStationName.style.removeProperty('--station-marquee-shift');
        return;
    }

    const track = ensureStationNameTrackNodes(currentStationName);
    const primaryCopy = track ? track.querySelector('.station-name-copy') : null;
    if (!track || !primaryCopy) return;

    const availableWidth = currentStationName.clientWidth || (currentStationName.parentElement ? currentStationName.parentElement.clientWidth : 0);
    if (!availableWidth) return;

    const fontSizePx = Math.round(parseFloat(window.getComputedStyle(currentStationName).fontSize) || 0);
    const stateKey = `${primaryCopy.textContent || ''}|${Math.round(availableWidth)}|${fontSizePx}|docked`;
    if (stateKey === lastMarqueeStateKey) return;
    lastMarqueeStateKey = stateKey;

    currentStationName.classList.remove('is-marquee');

    const prevTrackDisplay = track.style.display;
    const prevCopyDisplay = primaryCopy.style.display;
    const prevCopyWhiteSpace = primaryCopy.style.whiteSpace;
    const prevCopyPadding = primaryCopy.style.paddingRight;

    track.style.display = 'inline-block';
    primaryCopy.style.display = 'inline-block';
    primaryCopy.style.whiteSpace = 'nowrap';
    primaryCopy.style.paddingRight = '0px';

    const textWidth = primaryCopy.getBoundingClientRect().width;

    track.style.display = prevTrackDisplay;
    primaryCopy.style.display = prevCopyDisplay;
    primaryCopy.style.whiteSpace = prevCopyWhiteSpace;
    primaryCopy.style.paddingRight = prevCopyPadding;

    const overflowPx = Math.ceil(textWidth) - Math.floor(availableWidth);
    if (overflowPx > 2) {
        const durationSec = Math.max(5, Math.min(18, (overflowPx / 42) + 3));
        currentStationName.style.setProperty('--station-marquee-shift', `-${overflowPx}px`);
        currentStationName.style.setProperty('--station-marquee-duration', `${durationSec.toFixed(2)}s`);
        currentStationName.classList.add('is-marquee');
    } else {
        currentStationName.classList.remove('is-marquee');
        currentStationName.style.removeProperty('--station-marquee-duration');
        currentStationName.style.removeProperty('--station-marquee-shift');
    }
}

function scheduleStationNameMarqueeCheck() {
    if (stationMarqueeRafId !== null) return;
    stationMarqueeRafId = requestAnimationFrame(() => {
        stationMarqueeRafId = null;
        updateStationNameMarquee();
    });
}

// Mobile Portrait Sticky Radio Station Window (fixes compact #hero-section below #categories-nav when scrolled down while playing)
let isMobilePortraitHeroDocked = false;
let mobilePortraitDockRafId = null;

function isMobilePortraitDockEligible() {
    if (document.body.classList.contains('mobile-landscape') || document.body.classList.contains('is-fullscreen')) {
        return false;
    }
    if (isLandscapeDeckMode()) return false;
    return window.innerWidth <= 992;
}

function shouldShowDockedHeroWhilePlaying() {
    const activeStation = typeof getActiveStation === 'function' ? getActiveStation() : null;
    const hasActiveStream = Boolean(audioPlayer && (audioPlayer.currentSrc || audioPlayer.src || hlsInstance));
    return Boolean(activeStation || isRadioDesiredOn || hasActiveStream);
}

function syncMobilePortraitDockGeometry(heroSec) {
    if (!heroSec) return;
    const categoriesNavEl = document.getElementById('categories-nav');
    const appContainer = document.querySelector('.app-container');

    let dockTop = 12;
    let dockLeft = 12;
    let dockWidth = Math.max(240, window.innerWidth - 24);

    if (categoriesNavEl) {
        const navRect = categoriesNavEl.getBoundingClientRect();
        if (navRect.height > 0 && navRect.width > 0) {
            dockTop = Math.max(8, Math.round(navRect.bottom + 8));
            dockLeft = Math.round(navRect.left);
            dockWidth = Math.round(navRect.width);
        } else if (appContainer) {
            const appRect = appContainer.getBoundingClientRect();
            const cs = window.getComputedStyle(appContainer);
            const padL = parseFloat(cs.paddingLeft) || 12;
            const padR = parseFloat(cs.paddingRight) || 12;
            dockLeft = Math.round(appRect.left + padL);
            dockWidth = Math.max(240, Math.round(appRect.width - padL - padR));
        }
    }

    heroSec.style.setProperty('--mobile-hero-dock-top', `${dockTop}px`);
    heroSec.style.setProperty('--mobile-hero-dock-left', `${dockLeft}px`);
    heroSec.style.setProperty('--mobile-hero-dock-width', `${dockWidth}px`);
}

function undockMobilePortraitHero(heroSec, placeholder) {
    const wasDocked = isMobilePortraitHeroDocked || document.body.classList.contains('mobile-portrait-hero-docked');
    if (wasDocked) {
        document.body.classList.remove('mobile-portrait-hero-docked');
        isMobilePortraitHeroDocked = false;
    }
    if (placeholder) {
        placeholder.style.display = 'none';
        placeholder.style.height = '0px';
    }
    if (heroSec) {
        heroSec.style.removeProperty('--mobile-hero-dock-top');
        heroSec.style.removeProperty('--mobile-hero-dock-left');
        heroSec.style.removeProperty('--mobile-hero-dock-width');
    }
    if (wasDocked) {
        scheduleStationNameMarqueeCheck();
    }
}

function updateMobilePortraitDockedHero() {
    const heroSec = document.getElementById('hero-section');
    const placeholder = document.getElementById('hero-dock-placeholder');
    if (!heroSec || !placeholder) return;

    if (!isMobilePortraitDockEligible() || !shouldShowDockedHeroWhilePlaying()) {
        undockMobilePortraitHero(heroSec, placeholder);
        return;
    }

    const anchorRect = isMobilePortraitHeroDocked
        ? placeholder.getBoundingClientRect()
        : heroSec.getBoundingClientRect();

    // Dock once original hero-section scrolls off the top; undock with hysteresis when scrolled back up
    if (!isMobilePortraitHeroDocked) {
        if (anchorRect.bottom <= 24) {
            const cs = window.getComputedStyle(heroSec);
            const marginBottom = parseFloat(cs.marginBottom) || 0;
            const totalHeight = Math.max(0, Math.round(heroSec.offsetHeight + marginBottom));
            placeholder.style.height = `${totalHeight}px`;
            placeholder.style.display = 'block';
            syncMobilePortraitDockGeometry(heroSec);
            document.body.classList.add('mobile-portrait-hero-docked');
            isMobilePortraitHeroDocked = true;
            scheduleStationNameMarqueeCheck();
        }
    } else {
        if (anchorRect.bottom > 70) {
            undockMobilePortraitHero(heroSec, placeholder);
        } else {
            syncMobilePortraitDockGeometry(heroSec);
        }
    }
}

function scheduleMobilePortraitDockSync() {
    if (mobilePortraitDockRafId !== null) return;
    mobilePortraitDockRafId = requestAnimationFrame(() => {
        mobilePortraitDockRafId = null;
        updateMobilePortraitDockedHero();
    });
}

window.addEventListener('scroll', scheduleMobilePortraitDockSync, { passive: true });

// Landscape Dynamic Deck Layout Manager (Mobile & PC Landscape)
let isLandscapeDeckActive = false;

function isLandscapeDeckMode() {
    return window.innerWidth > window.innerHeight;
}

function updateLandscapeLayout() {
    const shouldBeLandscape = isLandscapeDeckMode();
    if (shouldBeLandscape === isLandscapeDeckActive) return;

    const appContainer = document.querySelector('.app-container');
    const header = document.getElementById('main-header') || document.querySelector('header');
    const headerControls = document.querySelector('.header-controls');
    const searchBar = document.getElementById('main-search-bar') || document.querySelector('.search-bar.main-search-bar');
    const mainTabs = document.getElementById('main-tabs');
    const mainDeckContainer = document.getElementById('main-deck-container');
    const deckLeftCol = document.getElementById('deck-left-col');
    const deckRightCol = document.getElementById('deck-right-col');
    const categoriesNav = document.getElementById('categories-nav');
    const heroSection = document.getElementById('hero-section');
    const appMain = document.getElementById('app-main') || document.querySelector('main');
    const discoveryView = document.getElementById('discovery-view');
    const discoveryGrid = document.getElementById('discovery-grid');
    const eqControlsRow = document.querySelector('.eq-controls-row');
    const playerControls = document.querySelector('.player-controls');

    if (shouldBeLandscape) {
        undockMobilePortraitHero(heroSection, document.getElementById('hero-dock-placeholder'));
        isLandscapeDeckActive = true;
        document.body.classList.add('mobile-landscape');

        // 1. Move Search Bar into Top Header (between logo and header-controls)
        if (header && searchBar && headerControls) {
            header.insertBefore(searchBar, headerControls);
        }

        // 2. Show Split Deck Container
        if (mainDeckContainer) {
            mainDeckContainer.style.display = 'grid';
        }

        // 3. Move Categories Nav & Hero Section into Left Column
        if (deckLeftCol) {
            if (categoriesNav) deckLeftCol.appendChild(categoriesNav);
            if (heroSection) deckLeftCol.appendChild(heroSection);
        }

        // 4. Move Main Tabs, EQ Controls (top of station list), & Content Views into Right Column
        if (deckRightCol) {
            if (mainTabs) deckRightCol.appendChild(mainTabs);
            if (eqControlsRow && !document.body.classList.contains('is-fullscreen')) {
                deckRightCol.appendChild(eqControlsRow);
            }
            if (appMain) deckRightCol.appendChild(appMain);
            setTimeout(() => scrollStationInLandscape('down'), 120);
        }
    } else {
        isLandscapeDeckActive = false;
        document.body.classList.remove('mobile-landscape');

        // 1. Restore Search Bar back to Main Navigation Tabs
        if (mainTabs && searchBar) {
            mainTabs.appendChild(searchBar);
        }

        // 2. Hide Split Deck Container
        if (mainDeckContainer) {
            mainDeckContainer.style.display = 'none';
        }

        // 3. Restore Main Tabs into App Container (before mainDeckContainer)
        if (appContainer && mainTabs && mainDeckContainer) {
            appContainer.insertBefore(mainTabs, mainDeckContainer);
        }

        // 4. Restore Hero Section back into Main (before discoveryView)
        if (appMain && heroSection && discoveryView) {
            appMain.insertBefore(heroSection, discoveryView);
            if (eqControlsRow) heroSection.appendChild(eqControlsRow);
        }

        // 5. Restore Categories Nav back into Discovery View (before discoveryGrid)
        if (discoveryView && categoriesNav && discoveryGrid) {
            discoveryView.insertBefore(categoriesNav, discoveryGrid);
        }

        // 6. Restore App Main back into App Container (before playerControls)
        if (appContainer && appMain && playerControls) {
            appContainer.insertBefore(appMain, playerControls);
        }
    }

    if (window.lucide) {
        lucide.createIcons();
    }
    updateMobilePortraitDockedHero();
    scheduleStationNameMarqueeCheck();
}

// In landscape mode: smooth scroll station list down (Next) or up (Previous)
function scrollStationInLandscape(direction = 'down') {
    if (!isLandscapeDeckMode() && !document.body.classList.contains('mobile-landscape')) return;

    requestAnimationFrame(() => {
        const isPlaylist = currentSource === 'playlist';
        const container = isPlaylist
            ? document.getElementById('full-playlist-list')
            : document.getElementById('stations-grid');
        if (!container) return;

        let activeItem = container.querySelector('.station-item.active');
        if (!activeItem && currentStationIndex >= 0) {
            activeItem = container.querySelector(`[data-index="${currentStationIndex}"]`);
        }
        if (!activeItem) return;

        const containerRect = container.getBoundingClientRect();
        const itemRect = activeItem.getBoundingClientRect();
        const currentScroll = container.scrollTop;

        // Center active station vertically in the right-column list container
        const targetScrollTop = currentScroll + (itemRect.top - containerRect.top) - (container.clientHeight / 2) + (itemRect.height / 2);

        container.scrollTo({
            top: Math.max(0, targetScrollTop),
            behavior: 'smooth'
        });
    });
}

window.addEventListener('resize', () => {
    updateLandscapeLayout();
    scheduleMobilePortraitDockSync();
    scheduleStationNameMarqueeCheck();
});
window.addEventListener('orientationchange', () => {
    setTimeout(() => {
        updateLandscapeLayout();
        updateMobilePortraitDockedHero();
        scheduleStationNameMarqueeCheck();
    }, 80);
});

function setupIntroSplash() {
    const introOverlay = document.getElementById('intro-splash-overlay');
    if (!introOverlay) {
        isIntroSplashDismissed = true;
        return false;
    }
    isIntroSplashDismissed = false;

    const dismissAndPlayFirst = (e) => {
        if (e && typeof e.preventDefault === 'function') e.preventDefault();
        if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
        if (isIntroSplashDismissed) return;
        isIntroSplashDismissed = true;

        markUserInteraction();
        ensureAudioContextResumed();
        introOverlay.classList.add('is-hidden');
        introOverlay.setAttribute('aria-hidden', 'true');
        setTimeout(() => {
            if (introOverlay.classList.contains('is-hidden')) {
                introOverlay.style.display = 'none';
            }
        }, 300);

        if (currentStations.length > 0) {
            playStation(0, 'search');
        } else {
            pendingStartFromIntroSplash = true;
            if (playerStatus) playerStatus.textContent = 'Starting Radio...';
        }
    };

    introOverlay.addEventListener('click', dismissAndPlayFirst);
    introOverlay.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.code === 'Space') {
            dismissAndPlayFirst(e);
        }
    });
    return true;
}

// Initialize Application
function init() {
    const hasIntroSplash = setupIntroSplash();
    setupEventListeners();
    setupHeroVolumeDrag();
    setupBlockRadioModal();
    setupHowToPlayModal();
    setAutoScanDuration(autoScanDuration, false);
    loadTheme();
    if (indiaCats) indiaCats.style.display = currentMode === 'India' ? 'flex' : 'none';
    if (globalCats) globalCats.style.display = currentMode === 'Global' ? 'flex' : 'none';
    fetchStations('', 'India', '', !hasIntroSplash);
    updatePlaylistDeleteUI();
    renderPlaylist();
    if (volBoostCheck) {
        volBoostCheck.checked = isVolBoostEnabled;
        const volCheckContainer = volBoostCheck.closest('.vol-boost-check');
        if (volCheckContainer) {
            volCheckContainer.classList.toggle('active', isVolBoostEnabled);
        }
    }
    updateVolume(30);
    loadFontSize();
    setupStatusObserver();
    setupBackgroundAndAudioFocusListeners();
    updateLandscapeLayout();
    updateMobilePortraitDockedHero();
    scheduleStationNameMarqueeCheck();
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(scheduleStationNameMarqueeCheck).catch(() => {});
    }
}

function setupStatusObserver() {
    if (!playerStatus) return;
    const statusObserver = new MutationObserver(() => {
        const text = playerStatus.textContent.toLowerCase();

        if (text.includes('buffer') || text.includes('load') || text.includes('scan') || text.includes('tune')) {
            playerStatus.style.color = 'var(--gold-accent)';
            playerStatus.style.background = 'rgba(245, 158, 11, 0.15)';
            playerStatus.style.borderColor = 'rgba(245, 158, 11, 0.3)';
            playerStatus.style.boxShadow = '0 0 12px rgba(245, 158, 11, 0.3)';
        } else if (text.includes('play')) {
            playerStatus.style.color = 'var(--emerald-accent)';
            playerStatus.style.background = 'rgba(16, 185, 129, 0.15)';
            playerStatus.style.borderColor = 'rgba(16, 185, 129, 0.3)';
            playerStatus.style.boxShadow = '0 0 12px rgba(16, 185, 129, 0.3)';
        } else if (text.includes('pause') || text.includes('stop') || text.includes('error') || text.includes('fail') || text.includes('stall')) {
            playerStatus.style.color = 'var(--accent-color)';
            playerStatus.style.background = 'rgba(236, 72, 153, 0.15)';
            playerStatus.style.borderColor = 'rgba(236, 72, 153, 0.3)';
            playerStatus.style.boxShadow = '0 0 12px rgba(236, 72, 153, 0.3)';
        } else {
            playerStatus.style.color = 'var(--cyan-accent)';
            playerStatus.style.background = 'rgba(6, 182, 212, 0.15)';
            playerStatus.style.borderColor = 'rgba(6, 182, 212, 0.3)';
            playerStatus.style.boxShadow = '0 0 12px rgba(6, 182, 212, 0.3)';
        }
    });
    statusObserver.observe(playerStatus, { childList: true, characterData: true, subtree: true });
}

let isCategoryDragging = false;
let hasDraggedCategory = false;

function setupEventListeners() {
    // Search
    const clearSearchInput = () => {
        searchInput.value = '';
        clearSearchBtn.style.display = 'none';
        fetchStations('', currentMode === 'India' ? 'India' : '');
    };
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('input', () => {
        clearSearchBtn.style.display = searchInput.value.trim() ? 'flex' : 'none';
    });
    clearSearchBtn.addEventListener('click', clearSearchInput);
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            performSearch();
        } else if (e.key === 'Escape') {
            if (searchInput.value) clearSearchInput();
            searchInput.blur();
        }
    });

    function performSearch() {
        const query = searchInput.value.trim();
        const country = currentMode === 'India' ? 'India' : '';
        fetchStations(query, country);
        switchView('discovery');
    }

    // Mode Toggle (India / Global)
    modeToggleBtn.addEventListener('click', () => {
        searchInput.value = '';
        clearSearchBtn.style.display = 'none';
        if (currentMode === 'India') {
            currentMode = 'Global';
            modeToggleText.textContent = 'Global';
            if (modeToggleIcon) modeToggleIcon.textContent = '🌍';
            modeToggleBtn.classList.remove('india-active');
            indiaCats.style.display = 'none';
            globalCats.style.display = 'flex';
            fetchStations('', '');
        } else {
            currentMode = 'India';
            modeToggleText.textContent = 'India';
            if (modeToggleIcon) modeToggleIcon.textContent = '🇮🇳';
            modeToggleBtn.classList.add('india-active');
            globalCats.style.display = 'none';
            indiaCats.style.display = 'flex';
            fetchStations('', 'India');
        }
        resetRegionalDropdownUI();
        updateActiveCat('All');
        if (categoriesBar) categoriesBar.scrollLeft = 0;
        switchView('discovery');
    });

    // Smooth Drag-to-Scroll & Selection for Categories (India & Global)
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;

    // Categories Selection (prevents accidental clicks while dragging)
    catButtons.forEach(btn => {
        if (btn.id === 'regional-dropdown-btn') return;
        btn.addEventListener('click', (e) => {
            if (isCategoryDragging || hasDraggedCategory) {
                e.preventDefault();
                e.stopImmediatePropagation();
                return;
            }
            resetRegionalDropdownUI();
            const tag = btn.dataset.tag;
            const country = currentMode === 'India' ? 'India' : '';
            fetchStations('', country, tag, true);
            updateActiveCat(btn.textContent);
            switchView('discovery');
        });
    });

    setupRegionalCategoryDropdown();

    if (categoriesBar) {
        // Mouse Drag
        categoriesBar.addEventListener('mousedown', (e) => {
            isDown = true;
            hasDraggedCategory = false;
            categoriesBar.classList.add('is-dragging');
            startX = e.pageX - categoriesBar.offsetLeft;
            scrollLeft = categoriesBar.scrollLeft;
        });

        window.addEventListener('mouseup', () => {
            if (!isDown) return;
            isDown = false;
            categoriesBar.classList.remove('is-dragging');
            setTimeout(() => {
                isCategoryDragging = false;
                hasDraggedCategory = false;
            }, 60);
        });

        window.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            const x = e.pageX - categoriesBar.offsetLeft;
            const walk = (x - startX) * 1.6;
            if (Math.abs(walk) > 4) {
                hasDraggedCategory = true;
                isCategoryDragging = true;
            }
            categoriesBar.scrollLeft = scrollLeft - walk;
        });

        // Touch Drag for Mobile, Tablet, and Mobile Landscape
        let touchStartX = 0;
        let touchScrollLeft = 0;
        let isTouching = false;

        categoriesBar.addEventListener('touchstart', (e) => {
            if (e.touches.length !== 1) return;
            isTouching = true;
            hasDraggedCategory = false;
            touchStartX = e.touches[0].pageX - categoriesBar.offsetLeft;
            touchScrollLeft = categoriesBar.scrollLeft;
        }, { passive: true });

        categoriesBar.addEventListener('touchmove', (e) => {
            if (!isTouching || e.touches.length !== 1) return;
            const x = e.touches[0].pageX - categoriesBar.offsetLeft;
            const walk = (x - touchStartX) * 1.5;
            if (Math.abs(walk) > 4) {
                hasDraggedCategory = true;
                isCategoryDragging = true;
            }
            categoriesBar.scrollLeft = touchScrollLeft - walk;
        }, { passive: true });

        categoriesBar.addEventListener('touchend', () => {
            isTouching = false;
            setTimeout(() => {
                isCategoryDragging = false;
                hasDraggedCategory = false;
            }, 80);
        }, { passive: true });

        categoriesBar.addEventListener('touchcancel', () => {
            isTouching = false;
            isCategoryDragging = false;
            hasDraggedCategory = false;
        }, { passive: true });

        // Horizontal scrolling with Trackpad / Mouse Wheel
        categoriesBar.addEventListener('wheel', (e) => {
            if (e.deltaY !== 0 || e.deltaX !== 0) {
                e.preventDefault();
                const delta = e.deltaX !== 0 ? e.deltaX : e.deltaY;
                categoriesBar.scrollLeft += delta;
            }
        }, { passive: false });
    }

    // Refresh button
    if (tabRefreshBtn) {
        tabRefreshBtn.addEventListener('click', () => fetchStations(lastQuery, lastCountry, lastTag));
    }

    // Fullscreen (toggles fullscreen <-> normal screen ONLY on 2 clicks/taps inside #hero-section)
    const heroSectionEl = document.getElementById('hero-section');
    let fsFallbackTimer = null;
    const getNativeFullscreenEl = () => (
        document.fullscreenElement
        || document.webkitFullscreenElement
        || document.mozFullScreenElement
        || document.msFullscreenElement
        || null
    );
    const isFullscreenApiEnabled = () => Boolean(
        document.fullscreenEnabled
        || document.webkitFullscreenEnabled
        || document.mozFullScreenEnabled
        || document.msFullscreenEnabled
    );

    const applyFullscreenClasses = (isFS) => {
        if (fsFallbackTimer) {
            clearTimeout(fsFallbackTimer);
            fsFallbackTimer = null;
        }
        isDraggingHeroVol = false;
        if (heroSectionEl) heroSectionEl.classList.remove('is-dragging-vol');

        document.documentElement.classList.toggle('is-fullscreen', isFS);
        document.body.classList.toggle('is-fullscreen', isFS);

        const eqControlsRow = document.querySelector('.eq-controls-row');
        const deckRightCol = document.getElementById('deck-right-col');
        const appMain = document.getElementById('app-main') || document.querySelector('main');

        if (isFS) {
            const regionalBtn = document.getElementById('regional-dropdown-btn');
            const regionalMenu = document.getElementById('regional-dropdown-menu');
            if (regionalMenu) regionalMenu.style.display = 'none';
            if (regionalBtn) regionalBtn.setAttribute('aria-expanded', 'false');
            if (quickControlsMenu) quickControlsMenu.style.display = 'none';
            if (eqControlsRow && heroSectionEl && eqControlsRow.parentElement !== heroSectionEl) {
                heroSectionEl.appendChild(eqControlsRow);
            }
        } else if (eqControlsRow) {
            if (isLandscapeDeckActive && deckRightCol) {
                if (appMain && appMain.parentElement === deckRightCol) {
                    deckRightCol.insertBefore(eqControlsRow, appMain);
                } else {
                    deckRightCol.appendChild(eqControlsRow);
                }
            } else if (heroSectionEl && eqControlsRow.parentElement !== heroSectionEl) {
                heroSectionEl.appendChild(eqControlsRow);
            }
        }

        updateMobilePortraitDockedHero();
        scheduleMobilePortraitDockSync();
        scheduleStationNameMarqueeCheck();
    };

    const handleFSChange = () => {
        applyFullscreenClasses(Boolean(getNativeFullscreenEl()));
    };

    const toggleFullscreen = () => {
        if (fsFallbackTimer) {
            clearTimeout(fsFallbackTimer);
            fsFallbackTimer = null;
        }
        const nativeFS = getNativeFullscreenEl();
        const isCurrentlyFS = Boolean(nativeFS || document.body.classList.contains('is-fullscreen'));

        if (!isCurrentlyFS) {
            const el = document.documentElement;
            const reqFS = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
            if (reqFS && isFullscreenApiEnabled()) {
                try {
                    const res = reqFS.call(el);
                    if (res && typeof res.catch === 'function') {
                        res.catch(() => applyFullscreenClasses(true));
                    }
                    fsFallbackTimer = setTimeout(() => {
                        if (!getNativeFullscreenEl() && !document.body.classList.contains('is-fullscreen')) {
                            applyFullscreenClasses(true);
                        }
                    }, 150);
                } catch (err) {
                    applyFullscreenClasses(true);
                }
            } else {
                applyFullscreenClasses(true);
            }
        } else {
            const exitFS = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
            if (nativeFS && exitFS) {
                try {
                    const res = exitFS.call(document);
                    if (res && typeof res.catch === 'function') {
                        res.catch(() => applyFullscreenClasses(false));
                    }
                    fsFallbackTimer = setTimeout(() => {
                        if (!getNativeFullscreenEl() && document.body.classList.contains('is-fullscreen')) {
                            applyFullscreenClasses(false);
                        }
                    }, 150);
                } catch (err) {
                    applyFullscreenClasses(false);
                }
            } else {
                applyFullscreenClasses(false);
            }
        }
    };

    // Quick Controls Dropdown Toggle Menu
    if (quickControlsToggle && quickControlsMenu) {
        quickControlsToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            quickControlsMenu.style.display = quickControlsMenu.style.display === 'none' ? 'flex' : 'none';
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.quick-controls-wrapper')) {
                quickControlsMenu.style.display = 'none';
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && quickControlsMenu.style.display !== 'none') {
                quickControlsMenu.style.display = 'none';
            }
        });

        quickControlsMenu.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }

    // Double-click or double-tap ONLY inside #hero-section to toggle fullscreen <-> normal screen
    if (heroSectionEl) {
        const isValidHeroFullscreenTarget = (target) => {
            if (!target || !heroSectionEl.contains(target)) return false;
            if (target.closest('input, textarea, select, button, a, label, .fav-heart-btn, .vol-boost-check, .player-controls, #next-btn, #prev-btn, #play-pause-btn')) {
                return false;
            }
            return true;
        };

        let lastHeroFullscreenToggleAt = 0;
        let lastHeroTapAt = 0;
        let heroTouchStartX = 0;
        let heroTouchStartY = 0;
        let heroTouchMoved = false;

        heroSectionEl.addEventListener('touchstart', (e) => {
            if (e.touches.length !== 1 || !isValidHeroFullscreenTarget(e.target)) {
                heroTouchMoved = true;
                return;
            }
            heroTouchStartX = e.touches[0].clientX;
            heroTouchStartY = e.touches[0].clientY;
            heroTouchMoved = false;
        }, { passive: true });

        heroSectionEl.addEventListener('touchmove', (e) => {
            if (heroTouchMoved || e.touches.length !== 1) return;
            const dx = e.touches[0].clientX - heroTouchStartX;
            const dy = e.touches[0].clientY - heroTouchStartY;
            if (Math.hypot(dx, dy) > 8) {
                heroTouchMoved = true;
            }
        }, { passive: true });

        heroSectionEl.addEventListener('touchend', (e) => {
            if (heroTouchMoved || document.body.classList.contains('mobile-portrait-hero-docked') || !isValidHeroFullscreenTarget(e.target)) {
                lastHeroTapAt = 0;
                return;
            }
            const now = Date.now();
            if (lastHeroTapAt > 0 && (now - lastHeroTapAt) <= 420) {
                lastHeroTapAt = 0;
                lastHeroFullscreenToggleAt = now;
                if (e.cancelable) e.preventDefault();
                toggleFullscreen();
            } else {
                lastHeroTapAt = now;
            }
        });

        heroSectionEl.addEventListener('dblclick', (e) => {
            if (!isValidHeroFullscreenTarget(e.target)) return;
            if (document.body.classList.contains('mobile-portrait-hero-docked')) return;
            if (Date.now() - lastHeroFullscreenToggleAt < 450) return;

            e.preventDefault();
            if (window.getSelection) {
                const sel = window.getSelection();
                if (sel && typeof sel.removeAllRanges === 'function') sel.removeAllRanges();
            }
            lastHeroFullscreenToggleAt = Date.now();
            toggleFullscreen();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !getNativeFullscreenEl() && document.body.classList.contains('is-fullscreen')) {
            applyFullscreenClasses(false);
        }
    });

    ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange'].forEach(evt => {
        document.addEventListener(evt, handleFSChange);
    });

    // View Switcher (Grid / List)
    if (gridViewBtn && listViewBtn) {
        gridViewBtn.addEventListener('click', () => {
            gridViewBtn.classList.add('active');
            listViewBtn.classList.remove('active');
            stationsGrid.classList.add('grid-layout');
        });
        listViewBtn.addEventListener('click', () => {
            listViewBtn.classList.add('active');
            gridViewBtn.classList.remove('active');
            stationsGrid.classList.remove('grid-layout');
        });
    }

    // Theme Toggle
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    const headerThemeBtn = document.getElementById('header-theme-btn');
    if (headerThemeBtn) {
        headerThemeBtn.addEventListener('click', toggleTheme);
    }

    // Playlist Delete Toggle
    if (playlistDeleteToggle) {
        playlistDeleteToggle.addEventListener('click', togglePlaylistDeleteMode);
    }

    // Playback Controls
    playPauseBtn.addEventListener('click', togglePlay);
    prevBtn.addEventListener('click', playPrevious);
    nextBtn.addEventListener('click', playNext);

    // Playlist Add / Heart Button
    addToPlaylistBtn.addEventListener('click', () => {
        const activeStation = getActiveStation();
        if (activeStation) {
            togglePlaylistStation(activeStation);
        }
    });

    // FX Toggles
    if (eqHdBtn) eqHdBtn.addEventListener('click', toggleHDEQ);
    if (djBoostBtn) djBoostBtn.addEventListener('click', toggleDJBoost);
    if (surround3dBtn) surround3dBtn.addEventListener('click', toggle3DSurround);
    if (volBoostCheck) volBoostCheck.addEventListener('change', toggleVolBoost);
    if (smartAutoScanBtn) smartAutoScanBtn.addEventListener('click', toggleSmartAutoScan);

    const autoScanSpeedMenuSelect = document.getElementById('auto-scan-speed-menu-select');
    if (autoScanSpeedMenuSelect) {
        autoScanSpeedMenuSelect.addEventListener('change', (e) => setAutoScanDuration(e.target.value));
    }

    // Sleep Timer Select
    if (sleepTimerSelect) {
        sleepTimerSelect.addEventListener('change', (e) => {
            const mins = parseInt(e.target.value);
            setSleepTimer(mins);
        });
    }

    // Application Font Size Selectors (Header Controls & Deck Settings Menu)
    const fontSizeSelects = document.querySelectorAll('.font-size-select');
    fontSizeSelects.forEach(select => {
        select.addEventListener('change', (e) => {
            setAppFontSize(e.target.value, true);
        });
    });

    if (appMuteIndicator) {
        appMuteIndicator.addEventListener('click', () => {
            updateVolume(lastVolume > 0 ? lastVolume : 30, true);
        });
    }

    // Main Tabs
    mainTabs.forEach(tab => {
        tab.addEventListener('click', () => switchView(tab.dataset.tab));
    });

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
        if (!isIntroSplashDismissed) {
            if (e.code === 'Space' || e.key === 'Enter') {
                const introOverlay = document.getElementById('intro-splash-overlay');
                if (introOverlay) {
                    e.preventDefault();
                    introOverlay.click();
                }
            }
            return;
        }
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        switch (e.code) {
            case 'Space': e.preventDefault(); togglePlay(); break;
            case 'ArrowUp': e.preventDefault(); updateVolume(Math.min(100, currentVolumeLevel + 5), true); break;
            case 'ArrowDown': e.preventDefault(); updateVolume(Math.max(0, currentVolumeLevel - 5), true); break;
            case 'ArrowLeft': e.preventDefault(); playPrevious(); break;
            case 'ArrowRight': e.preventDefault(); playNext(); break;
            case 'KeyM':
                e.preventDefault();
                updateVolume(currentVolumeLevel > 0 ? 0 : (lastVolume > 0 ? lastVolume : 30), true);
                break;
        }
    });

    // Audio Event Handlers
    audioPlayer.onplay = () => {
        ensureAudioContextResumed();
        applyAudioFXSettings();
        isRadioDesiredOn = true;
        isPausedByExternalMedia = false;
        externalPauseTimestamp = 0;
        isExplicitMediaSessionPause = false;
        applyRadioPlayingUI();
    };

    audioPlayer.onplaying = () => {
        consecutiveErrors = 0;
        activeStreamFallbackHandler = null;
        isSwitchingStation = false;
        isRadioDesiredOn = true;
        isPausedByExternalMedia = false;
        externalPauseTimestamp = 0;
        if (playCheckTimeout) {
            clearTimeout(playCheckTimeout);
            playCheckTimeout = null;
        }
        applyRadioPlayingUI();
    };

    audioPlayer.onpause = () => {
        if (playCheckTimeout) {
            clearTimeout(playCheckTimeout);
            playCheckTimeout = null;
        }
        if (suppressPauseStatus) {
            suppressPauseStatus = false;
            return;
        }
        if (isExplicitMediaSessionPause) {
            isExplicitMediaSessionPause = false;
            isRadioDesiredOn = false;
            isPausedByExternalMedia = false;
            externalPauseTimestamp = 0;
            applyRadioPausedUI('Paused', true);
            return;
        }
        if (isSwitchingStation) {
            return;
        }
        const hasLoadedStream = !!(audioPlayer.currentSrc || audioPlayer.src || hlsInstance);
        if (isRadioDesiredOn && hasLoadedStream && !audioPlayer.error && !audioPlayer.ended) {
            enterExternalMediaPauseState(false);
            return;
        }
        applyRadioPausedUI('Paused');
    };

    audioPlayer.onerror = () => {
        if (playCheckTimeout) {
            clearTimeout(playCheckTimeout);
            playCheckTimeout = null;
        }
        if (!isRadioDesiredOn || isPausedByExternalMedia) {
            return;
        }
        if (typeof activeStreamFallbackHandler === 'function') {
            const fallbackFn = activeStreamFallbackHandler;
            activeStreamFallbackHandler = null;
            if (fallbackFn('media_element_error')) return;
        }
        consecutiveErrors++;
        if (consecutiveErrors < 8) {
            playerStatus.textContent = 'Stream Error - Auto reconnecting...';
            setTimeout(() => {
                if (isRadioDesiredOn && !isPausedByExternalMedia) {
                    playNext();
                }
            }, 1500);
        } else {
            clearRadioPlaybackDesiredState();
            applyRadioPausedUI('Playback Error');
            consecutiveErrors = 0;
        }
    };

    audioPlayer.onended = () => {
        if (!isRadioDesiredOn || isPausedByExternalMedia || isSwitchingStation) return;
        const target = getResumeStationTarget();
        if (target) {
            playStation(target.index, target.source, null, { isResumeRefresh: true });
        }
    };
}

// ==========================================================================
// Original Station Logo Loader (Fallback to logo.png when empty/unavailable)
// ==========================================================================
const apiLogoByName = new Map();
const apiLogoByUrl = new Map();

function normalizeLogoLookupName(name) {
    return (name || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
}

function normalizeLogoLookupUrl(url) {
    return (url || '').trim().toLowerCase();
}

function addCandidateLogoUrl(list, rawUrl) {
    const clean = sanitizeUrl(rawUrl);
    if (!clean || isDefaultLogo(clean)) {
        return;
    }
    const isHttp = /^https?:\/\//i.test(clean);
    const isSafeRelative = !/^[a-z]+:/i.test(clean);
    if (!isHttp && !isSafeRelative) {
        return;
    }
    const pushUnique = (u) => {
        if (u && !list.includes(u)) list.push(u);
    };
    if (/^http:\/\//i.test(clean)) {
        const httpsUrl = 'https://' + clean.slice(7);
        const isHttpsPage = typeof window !== 'undefined' && window.location && window.location.protocol === 'https:';
        if (isHttpsPage) {
            pushUnique(httpsUrl);
            pushUnique(clean);
        } else {
            pushUnique(clean);
            pushUnique(httpsUrl);
        }
    } else {
        pushUnique(clean);
    }
}

function cacheApiStationLogos(apiStations) {
    if (!Array.isArray(apiStations)) return;
    apiStations.forEach(st => {
        if (!st) return;
        const fav = sanitizeUrl(st.favicon);
        const validFav = (fav && /^https?:\/\//i.test(fav) && !isDefaultLogo(fav)) ? fav : '';
        const hp = sanitizeUrl(st.homepage);
        const validHp = (hp && /^https?:\/\//i.test(hp)) ? hp : '';
        if (!validFav && !validHp) return;

        const info = { favicon: validFav, homepage: validHp };
        const nKey = normalizeLogoLookupName(st.name);
        const uKey = normalizeLogoLookupUrl(st.url_resolved || st.url);
        if (nKey && (!apiLogoByName.has(nKey) || (!apiLogoByName.get(nKey).favicon && validFav))) {
            apiLogoByName.set(nKey, info);
        }
        if (uKey && (!apiLogoByUrl.has(uKey) || (!apiLogoByUrl.get(uKey).favicon && validFav))) {
            apiLogoByUrl.set(uKey, info);
        }
    });
}

function enrichStationsWithOriginalLogos(stations) {
    if (!Array.isArray(stations)) return false;
    let updatedAny = false;
    stations.forEach(station => {
        if (!station) return;
        const brandLogo = getStationBrandLogo(station.name);
        if (brandLogo) {
            if (station.favicon !== brandLogo) {
                station.favicon = brandLogo;
                updatedAny = true;
            }
            return;
        }
        const uKey = normalizeLogoLookupUrl(station.url_resolved || station.url);
        const nKey = normalizeLogoLookupName(station.name);
        const match = (uKey && apiLogoByUrl.get(uKey)) || (nKey && apiLogoByName.get(nKey));
        if (!match) return;

        if ((!station.favicon || isDefaultLogo(station.favicon)) && match.favicon) {
            station.favicon = match.favicon;
            updatedAny = true;
        } else if (match.favicon && match.favicon !== station.favicon) {
            station._altFavicon = match.favicon;
        }
        if (!station.homepage && match.homepage) {
            station.homepage = match.homepage;
        }
    });
    return updatedAny;
}

function getOriginalLogoCandidates(station) {
    const candidates = [];
    if (!station) return candidates;
    const brandLogo = getStationBrandLogo(station.name);
    if (brandLogo) {
        return [brandLogo];
    }

    const uKey = normalizeLogoLookupUrl(station.url_resolved || station.url);
    const nKey = normalizeLogoLookupName(station.name);
    const apiMatch = (uKey && apiLogoByUrl.get(uKey)) || (nKey && apiLogoByName.get(nKey));

    addCandidateLogoUrl(candidates, station.favicon);
    if (station._altFavicon) addCandidateLogoUrl(candidates, station._altFavicon);
    if (apiMatch && apiMatch.favicon) addCandidateLogoUrl(candidates, apiMatch.favicon);

    const homepage = station.homepage || (apiMatch ? apiMatch.homepage : '');
    const cleanHp = sanitizeUrl(homepage);
    if (cleanHp && /^https?:\/\//i.test(cleanHp)) {
        try {
            const origin = new URL(cleanHp).origin;
            if (origin && origin !== 'null') {
                addCandidateLogoUrl(candidates, `${origin}/apple-touch-icon.png`);
                addCandidateLogoUrl(candidates, `${origin}/favicon.ico`);
            }
        } catch (e) {}
    }

    return candidates;
}

function handleStationLogoError(img) {
    if (!img) return;
    let remaining = [];
    const raw = img.getAttribute('data-logo-candidates');
    if (raw) {
        try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) remaining = parsed;
        } catch (e) {
            remaining = [];
        }
    }

    if (remaining.length > 0) {
        const nextUrl = remaining.shift();
        if (remaining.length > 0) {
            img.setAttribute('data-logo-candidates', JSON.stringify(remaining));
        } else {
            img.removeAttribute('data-logo-candidates');
        }
        img.src = nextUrl;
        return;
    }

    img.onload = null;
    img.onerror = null;
    img.src = DEFAULT_STATION_LOGO;
}
window.handleStationLogoError = handleStationLogoError;

function renderStationLogoHTML(station) {
    const rawName = station ? (station.name || 'FM') : 'FM';
    const candidates = getOriginalLogoCandidates(station);
    if (candidates.length === 0) {
        return `
            <div class="station-logo-slot">
                <img src="${DEFAULT_STATION_LOGO}" class="list-img" alt="${escapeHtml(rawName)}" width="52" height="52" loading="lazy" decoding="async">
            </div>
        `;
    }
    const primarySrc = escapeHtml(candidates[0]);
    const remainingAttr = candidates.length > 1 ? escapeHtml(JSON.stringify(candidates.slice(1))) : '';
    return `
        <div class="station-logo-slot">
            <img src="${primarySrc}" ${remainingAttr ? `data-logo-candidates="${remainingAttr}"` : ''} class="list-img" alt="" width="52" height="52" loading="lazy" decoding="async" referrerpolicy="no-referrer" onload="if (this.naturalWidth === 0) handleStationLogoError(this);" onerror="handleStationLogoError(this)">
        </div>
    `;
}

function applyOriginalStationLogo(imgElement, stationObj = null) {
    if (!imgElement) return;
    imgElement.style.display = 'block';
    const logoAttemptId = (imgElement._logoAttemptId || 0) + 1;
    imgElement._logoAttemptId = logoAttemptId;

    const useDefault = () => {
        if (imgElement._logoAttemptId !== logoAttemptId) return;
        imgElement.onload = null;
        imgElement.onerror = null;
        imgElement.src = DEFAULT_STATION_LOGO;
    };

    const candidates = getOriginalLogoCandidates(stationObj);
    if (candidates.length === 0) {
        useDefault();
        return;
    }

    let idx = 0;
    const tryNext = () => {
        if (imgElement._logoAttemptId !== logoAttemptId) return;
        if (idx >= candidates.length) {
            useDefault();
            return;
        }
        const url = candidates[idx++];
        imgElement.onload = () => {
            if (imgElement._logoAttemptId !== logoAttemptId) return;
            if (imgElement.naturalWidth === 0) {
                tryNext();
            }
        };
        imgElement.onerror = () => {
            if (imgElement._logoAttemptId !== logoAttemptId) return;
            tryNext();
        };
        imgElement.src = url;
    };

    tryNext();
}


function setMediaSessionPlaybackState(state) {
    if (!('mediaSession' in navigator)) return;
    try {
        navigator.mediaSession.playbackState = state;
    } catch (e) {}
}

function getResolvedMediaSessionArtworkUrl(station) {
    const brandLogo = getStationBrandLogo(station?.name || '');
    const candidate = brandLogo || sanitizeUrl(station?.favicon || '') || DEFAULT_STATION_LOGO;
    try {
        return new URL(candidate, window.location.href).href;
    } catch (e) {
        return DEFAULT_STATION_LOGO;
    }
}

function getArtworkMimeType(url) {
    const cleanUrl = String(url || '').split('?')[0].toLowerCase();
    if (cleanUrl.endsWith('.png')) return 'image/png';
    if (cleanUrl.endsWith('.webp')) return 'image/webp';
    if (cleanUrl.endsWith('.jpg') || cleanUrl.endsWith('.jpeg')) return 'image/jpeg';
    return undefined;
}

function updateMediaSessionMetadata(station) {
    if (!('mediaSession' in navigator) || typeof MediaMetadata !== 'function' || !station) return;
    try {
        const artworkUrl = getResolvedMediaSessionArtworkUrl(station);
        const artworkType = getArtworkMimeType(artworkUrl);
        const subtitle = [station.country || 'India', getCleanStationTags(station, 1, 'FM Radio')]
            .filter(Boolean)
            .join(' • ');
        const artworkList = artworkUrl ? ['96x96', '128x128', '192x192', '256x256', '512x512'].map(sizes => {
            const entry = { src: artworkUrl, sizes };
            if (artworkType) entry.type = artworkType;
            return entry;
        }) : [];
        navigator.mediaSession.metadata = new MediaMetadata({
            title: station.name || 'FM Radio',
            artist: subtitle || 'Live FM Radio',
            album: 'RKD FM Live Radio',
            artwork: artworkList
        });
        if (typeof navigator.mediaSession.setPositionState === 'function') {
            try {
                navigator.mediaSession.setPositionState();
            } catch (e) {}
        }
    } catch (e) {}
}

function applyRadioPlayingUI() {
    if (playPauseBtn) {
        playPauseBtn.innerHTML = '<i data-lucide="pause" id="play-icon"></i>';
        if (window.lucide) lucide.createIcons();
    }
    if (playerStatus) playerStatus.textContent = 'Playing';
    if (nowPlayingCard) nowPlayingCard.classList.add('playing');
    requestWakeLock();
    setMediaSessionPlaybackState('playing');
    updateMobilePortraitDockedHero();
}

function applyRadioPausedUI(statusText = 'Paused', preserveMediaSessionControls = false) {
    if (playPauseBtn) {
        playPauseBtn.innerHTML = '<i data-lucide="play" id="play-icon"></i>';
        if (window.lucide) lucide.createIcons();
    }
    if (playerStatus && statusText) playerStatus.textContent = statusText;
    if (nowPlayingCard) nowPlayingCard.classList.remove('playing');
    releaseWakeLock();
    setMediaSessionPlaybackState((isRadioDesiredOn || preserveMediaSessionControls) ? 'paused' : 'none');
    updateMobilePortraitDockedHero();
}

function clearRadioPlaybackDesiredState() {
    isRadioDesiredOn = false;
    isPausedByExternalMedia = false;
    externalPauseTimestamp = 0;
    isSwitchingStation = false;
    isResumingFromInterruption = false;
    if (resumeInterruptionDebounceTimer) {
        clearTimeout(resumeInterruptionDebounceTimer);
        resumeInterruptionDebounceTimer = null;
    }
    setMediaSessionPlaybackState('none');
    updateMobilePortraitDockedHero();
}

function handleStreamPlayNotAllowed(options = null) {
    if (playCheckTimeout) {
        clearTimeout(playCheckTimeout);
        playCheckTimeout = null;
    }
    isSwitchingStation = false;
    if (!options || !options.isResumeRefresh) {
        isRadioDesiredOn = false;
        isPausedByExternalMedia = false;
        externalPauseTimestamp = 0;
    } else {
        isPausedByExternalMedia = true;
    }
    applyRadioPausedUI('Tap to Play', Boolean(isRadioDesiredOn));
    attachUserInteractionAutoResume();
}

function getResumeStationTarget() {
    const activeList = currentSource === 'playlist' ? currentPlaylist : currentStations;
    if (activeList && activeList.length > 0 && currentStationIndex >= 0 && currentStationIndex < activeList.length) {
        return { index: currentStationIndex, source: currentSource };
    }
    if (currentStations && currentStations.length > 0) {
        return { index: 0, source: 'search' };
    }
    if (currentPlaylist && currentPlaylist.length > 0) {
        return { index: 0, source: 'playlist' };
    }
    return null;
}

function hasOtherActiveInPageMedia() {
    for (const el of Array.from(activeExternalInPageMedia)) {
        if (!el || !el.isConnected || el.paused || el.ended) {
            activeExternalInPageMedia.delete(el);
        }
    }
    if (activeExternalInPageMedia.size > 0) return true;
    const mediaEls = document.querySelectorAll('audio, video');
    for (const el of mediaEls) {
        if (el !== audioPlayer && !el.paused && !el.ended) {
            return true;
        }
    }
    return false;
}

function enterExternalMediaPauseState(pauseMediaElement = true) {
    if (!isRadioDesiredOn) return false;
    if (playCheckTimeout) {
        clearTimeout(playCheckTimeout);
        playCheckTimeout = null;
    }
    isPausedByExternalMedia = true;
    if (!externalPauseTimestamp) externalPauseTimestamp = Date.now();
    if (hlsInstance && typeof hlsInstance.stopLoad === 'function') {
        try {
            hlsInstance.stopLoad();
        } catch (e) {}
    }
    if (pauseMediaElement && audioPlayer && !audioPlayer.paused) {
        suppressPauseStatus = true;
        setTimeout(() => { suppressPauseStatus = false; }, 150);
        audioPlayer.pause();
    }
    applyRadioPausedUI('Paused');
    return true;
}

function pauseForExternalMedia() {
    return enterExternalMediaPauseState(true);
}

async function resumeRadioAfterExternalMedia(reason = 'external-ended', resumeOpts = {}) {
    if (!isRadioDesiredOn || !isPausedByExternalMedia || isResumingFromInterruption) return false;
    if (hasOtherActiveInPageMedia()) return false;
    if (audioCtx && audioCtx.state === 'interrupted') return false;

    const now = Date.now();
    if (!resumeOpts.bypassCooldown && (now - lastAutoResumeAttemptTs) < 450) {
        return false;
    }
    lastAutoResumeAttemptTs = now;
    isResumingFromInterruption = true;
    const pauseDurationMs = externalPauseTimestamp ? (now - externalPauseTimestamp) : 999999;

    try {
        // Call resume() synchronously in foreground/interruption turn before any awaits (vital for Mobile Safari/Chrome)
        if (audioCtx || needsWebAudioPipeline()) {
            initAudioEngine();
        }
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => {});
        }
        applyAudioFXSettings();

        const hasActiveSrc = Boolean(audioPlayer && (audioPlayer.currentSrc || audioPlayer.src));
        const canReuseUnlockedHls = Boolean(hlsInstance && pauseDurationMs <= 30000 && hasActiveSrc);
        const canReuseUnlockedDirect = Boolean(!hlsInstance && pauseDurationMs <= 8000 && hasActiveSrc && audioPlayer.readyState >= 1);

        if (canReuseUnlockedHls || canReuseUnlockedDirect) {
            isPausedByExternalMedia = false;
            externalPauseTimestamp = 0;
            try {
                if (canReuseUnlockedHls && typeof hlsInstance.startLoad === 'function') {
                    hlsInstance.startLoad(-1);
                }
                await audioPlayer.play();
                applyRadioPlayingUI();
                return true;
            } catch (err) {
                if (err && err.name === 'NotAllowedError') {
                    isPausedByExternalMedia = true;
                    applyRadioPausedUI('Tap to Play', true);
                    attachUserInteractionAutoResume();
                    return false;
                }
            }
        }

        const target = getResumeStationTarget();
        if (!target) {
            isPausedByExternalMedia = false;
            externalPauseTimestamp = 0;
            return false;
        }

        isPausedByExternalMedia = false;
        externalPauseTimestamp = 0;
        playStation(target.index, target.source, null, { isResumeRefresh: true });
        return true;
    } finally {
        isResumingFromInterruption = false;
    }
}

function scheduleResumeRadioAfterExternalMedia(reason = 'external-ended', delayMs = 140) {
    if (!isRadioDesiredOn || !isPausedByExternalMedia) return;
    if (resumeInterruptionDebounceTimer) {
        clearTimeout(resumeInterruptionDebounceTimer);
        resumeInterruptionDebounceTimer = null;
    }
    if (delayMs <= 0) {
        resumeRadioAfterExternalMedia(reason);
        return;
    }
    resumeInterruptionDebounceTimer = setTimeout(() => {
        resumeInterruptionDebounceTimer = null;
        resumeRadioAfterExternalMedia(reason);
    }, delayMs);
}

function setupBackgroundAndAudioFocusListeners() {
    if (backgroundListenersInitialized) return;
    backgroundListenersInitialized = true;

    // Declare continuous media playback session on iOS/WebKit browsers so background, screen-off, and folder/image switching keep playing
    if ('audioSession' in navigator) {
        try {
            navigator.audioSession.type = 'playback';
        } catch (e) {}
    }

    if ('mediaSession' in navigator) {
        const safeSetActionHandler = (action, handler) => {
            try {
                navigator.mediaSession.setActionHandler(action, handler);
            } catch (e) {}
        };
        safeSetActionHandler('play', () => {
            ensureAudioContextResumed();
            if (isRadioDesiredOn && isPausedByExternalMedia) {
                resumeRadioAfterExternalMedia('mediasession-play', { bypassCooldown: true });
                return;
            }
            if (audioPlayer && audioPlayer.paused && (audioPlayer.currentSrc || audioPlayer.src)) {
                isRadioDesiredOn = true;
                isPausedByExternalMedia = false;
                if (hlsInstance && typeof hlsInstance.startLoad === 'function') {
                    try { hlsInstance.startLoad(-1); } catch (e) {}
                }
                audioPlayer.play().then(() => {
                    applyRadioPlayingUI();
                }).catch(() => {
                    const target = getResumeStationTarget();
                    if (target) playStation(target.index, target.source);
                });
                return;
            }
            const target = getResumeStationTarget();
            if (target) {
                playStation(target.index, target.source);
            }
        });
        safeSetActionHandler('pause', () => {
            // Preserve station & paused MediaSession notification so mobile lock screen Play button remains usable
            isExplicitMediaSessionPause = true;
            isRadioDesiredOn = false;
            isPausedByExternalMedia = false;
            externalPauseTimestamp = 0;
            if (audioPlayer && !audioPlayer.paused) {
                audioPlayer.pause();
            } else {
                isExplicitMediaSessionPause = false;
                applyRadioPausedUI('Paused', true);
            }
            setTimeout(() => { isExplicitMediaSessionPause = false; }, 160);
        });
        safeSetActionHandler('stop', () => {
            isExplicitMediaSessionPause = true;
            try {
                stopRadioStream();
            } finally {
                setTimeout(() => { isExplicitMediaSessionPause = false; }, 160);
            }
        });
        safeSetActionHandler('previoustrack', () => stepStation(-1));
        safeSetActionHandler('nexttrack', () => stepStation(1));
    }

    // Do NOT pause on visibilitychange:hidden, window:blur, or pagehide so opening mobile folders, gallery images, or switching apps keeps FM playing.
    // On returning to foreground (or Chromium Android Page Lifecycle 'resume'), keep AudioContext & wake lock active or auto-resume after external media.
    const handleForegroundReturn = (sourceEvt) => {
        if (document.visibilityState && document.visibilityState !== 'visible') return;
        if (!isRadioDesiredOn) return;

        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => {});
        }

        if (isPausedByExternalMedia || (audioPlayer && audioPlayer.paused && !isSwitchingStation && !audioPlayer.error && !hasOtherActiveInPageMedia())) {
            isPausedByExternalMedia = true;
            resumeRadioAfterExternalMedia(sourceEvt);
            return;
        }

        if (audioPlayer && !audioPlayer.paused && (audioPlayer.currentSrc || audioPlayer.src)) {
            ensureAudioContextResumed();
            applyAudioFXSettings();
            requestWakeLock();
            setMediaSessionPlaybackState('playing');
        }
    };

    const handleBackgroundMinimize = () => {
        if (!isRadioDesiredOn || isPausedByExternalMedia) return;
        const activeStation = typeof getActiveStation === 'function' ? getActiveStation() : null;
        if (activeStation) {
            updateMediaSessionMetadata(activeStation);
        }
        setMediaSessionPlaybackState('playing');
        if (audioCtx && audioCtx.state === 'suspended' && audioPlayer && !audioPlayer.paused) {
            audioCtx.resume().catch(() => {});
        }
        if (hlsInstance && typeof hlsInstance.startLoad === 'function' && audioPlayer && !audioPlayer.paused) {
            try { hlsInstance.startLoad(); } catch (e) {}
        }
    };

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            handleForegroundReturn('visibilitychange');
        } else if (document.visibilityState === 'hidden') {
            handleBackgroundMinimize();
        }
    });
    document.addEventListener('resume', () => handleForegroundReturn('page-resume'));
    window.addEventListener('pagehide', handleBackgroundMinimize);
    window.addEventListener('focus', () => handleForegroundReturn('window-focus'));
    window.addEventListener('pageshow', () => handleForegroundReturn('pageshow'));

    // Coordinate with any other in-page <audio> or <video> elements (using capture because media events do not bubble)
    document.addEventListener('play', (e) => {
        const target = e.target;
        if (!(target instanceof HTMLMediaElement)) return;
        if (target === audioPlayer) return;

        activeExternalInPageMedia.add(target);
        if (isRadioDesiredOn) {
            pauseForExternalMedia();
        }
    }, true);

    const handleExternalInPageMediaStop = (e) => {
        const target = e.target;
        if (!(target instanceof HTMLMediaElement)) return;
        if (target === audioPlayer) return;

        const wasTracked = activeExternalInPageMedia.has(target);
        if ((e.type === 'emptied' || e.type === 'abort') && !wasTracked) return;
        activeExternalInPageMedia.delete(target);

        if (isRadioDesiredOn && isPausedByExternalMedia && !hasOtherActiveInPageMedia()) {
            scheduleResumeRadioAfterExternalMedia(`in-page-${e.type}`, 100);
        }
    };
    document.addEventListener('pause', handleExternalInPageMediaStop, true);
    document.addEventListener('ended', handleExternalInPageMediaStop, true);
    document.addEventListener('emptied', handleExternalInPageMediaStop, true);
    document.addEventListener('abort', handleExternalInPageMediaStop, true);

    // Optional DOM event listeners for mobile Android WebView / Capacitor / Cordova wrappers
    window.addEventListener('externalmediapause', () => window.handleExternalMediaEvent('pause'));
    window.addEventListener('externalmediaresume', () => window.handleExternalMediaEvent('resume'));
    window.addEventListener('audiofocuschange', (e) => {
        if (e && e.detail !== undefined) {
            window.handleAudioFocusChange(e.detail);
        }
    });
}

// Optional hooks for native Android/Desktop WebView wrappers to forward OS AudioFocus / external player state
window.handleExternalMediaEvent = function(action) {
    const normalized = String(action || '').trim().toLowerCase();
    if (normalized === 'pause' || normalized === 'start' || normalized === 'playing' || normalized === 'interrupted' || normalized === 'loss' || normalized === 'loss_transient') {
        return isRadioDesiredOn ? pauseForExternalMedia() : false;
    }
    if (normalized === 'resume' || normalized === 'stop' || normalized === 'ended' || normalized === 'exit' || normalized === 'gain') {
        if (isRadioDesiredOn && isPausedByExternalMedia) {
            resumeRadioAfterExternalMedia(`bridge-${normalized}`, { bypassCooldown: true });
            return true;
        }
        return false;
    }
    return false;
};

window.handleAudioFocusChange = function(focusChange) {
    if (focusChange === -1 || focusChange === -2) {
        return window.handleExternalMediaEvent('loss');
    }
    if (focusChange === -3) {
        if (isRadioDesiredOn && masterGainNode && audioCtx) {
            masterGainNode.gain.setTargetAtTime(Math.min(0.15, (currentVolumeLevel / 100) * 0.35), audioCtx.currentTime, 0.05);
        }
        return true;
    }
    if (focusChange === 1) {
        applyAudioFXSettings();
        return window.handleExternalMediaEvent('gain');
    }
    return window.handleExternalMediaEvent(focusChange);
};

let userInteractionListenerActive = false;
function attachUserInteractionAutoResume() {
    if (userInteractionListenerActive) return;
    userInteractionListenerActive = true;

    const cleanup = () => {
        document.removeEventListener('click', resumeOnGesture);
        document.removeEventListener('touchend', resumeOnGesture);
        document.removeEventListener('keydown', resumeOnGesture);
        userInteractionListenerActive = false;
    };

    const resumeOnGesture = (e) => {
        // Skip if user already tapped an explicit player/station control directly
        if (e && e.target && e.target.closest && e.target.closest('.station-item, .playlist-item, #play-pause-btn, #prev-btn, #next-btn')) {
            cleanup();
            return;
        }
        cleanup();

        if (isRadioDesiredOn && isPausedByExternalMedia) {
            ensureAudioContextResumed();
            resumeRadioAfterExternalMedia('user-gesture', { bypassCooldown: true });
            return;
        }

        if (audioPlayer.paused && (audioPlayer.currentSrc || audioPlayer.src)) {
            ensureAudioContextResumed();
            audioPlayer.play().then(() => {
                isRadioDesiredOn = true;
                isPausedByExternalMedia = false;
                externalPauseTimestamp = 0;
                isSwitchingStation = false;
                applyRadioPlayingUI();
            }).catch(err => {
                console.warn('Playback error on user gesture:', err);
                if (err && err.name === 'NotAllowedError') {
                    attachUserInteractionAutoResume();
                }
            });
        }
    };

    document.addEventListener('click', resumeOnGesture, { once: true });
    document.addEventListener('touchend', resumeOnGesture, { once: true });
    document.addEventListener('keydown', resumeOnGesture, { once: true });
}

// Fetch Stations

// Top Featured India Stations explicitly prioritized at the top of the India category list
const TOP_INDIA_FEATURED_STATIONS = [
    {
        stationuuid: 'custom-vividh-bharati-kanpur',
        name: 'Vividh Bharati Kanpur FM',
        url_resolved: 'https://radio.wavespb.com/live/278ca8613f27411e/278ca8613f27411e.m3u8',
        fallbackUrls: [
            'https://radio.wavespb.com/live/146ed6ec6dea5a24/146ed6ec6dea5a24.m3u8',
            'https://air.pc.cdn.bitgravity.com/air/live/pbaudio001/playlist.m3u8'
        ],
        favicon: 'vividh_bharti_logo.png',
        country: 'India',
        tags: 'air, akashvani, vividh bharati, kanpur, hindi, entertainment, retro',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-rainbow-kanpur',
        name: 'AIR FM Rainbow Kanpur',
        url_resolved: 'https://radio.wavespb.com/live/c0df5324304ad39e/c0df5324304ad39e.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'air, rainbow fm, kanpur, hindi, entertainment',
        lastcheckok: 1
    },
    {
        stationuuid: '8a76a0d5-8d10-400a-b6eb-a7725646d314',
        name: 'MY CLUB REMIX',
        url_resolved: 'http://stream.zeno.fm/u7eee0hyzp8uv',
        favicon: 'http://zeno.fm/favicon.ico',
        country: 'India',
        tags: 'dj remix, club remix, dance, party',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-anbu-fm-hindi',
        name: 'Anbu FM Hindi',
        url_resolved: 'https://stream.zeno.fm/u7yaqq493v8uv',
        fallbackUrls: ['https://stream.zeno.fm/dfeeuq493v8uv'],
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/10/anbu-fm-hindi.jpg',
        country: 'India',
        tags: 'dj remix, remix, anbu fm hindi, hindi, dance, bollywood, party',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-radio-manpasand',
        name: 'Radio Manpasand',
        url_resolved: 'https://c5.radioboss.fm:18125/stream',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/08/radio-manpasand-hindi.jpg',
        country: 'India',
        tags: 'dj remix, remix, radio manpasand, hindi, bollywood, dance, party',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bollywood-beyond',
        name: 'Bollywood Beyond',
        url_resolved: 'https://s6.yesstreaming.net/proxy/john1237?mp=/live',
        favicon: 'https://cdn.onlineradiobox.com/img/fblogo/8/24708.v7.png',
        country: 'India',
        tags: 'dj remix, remix, bollywood beyond, dance, party',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bollywood-workout',
        name: 'Bollywood Workout',
        url_resolved: 'https://drive.uber.radio/uber/bollywoodworkout/icecast.audio',
        favicon: 'https://manager.uber.radio/static/uploads/station/fa07c5f2-f53d-450c-93ac-db31e477db92.png',
        country: 'India',
        tags: 'dj remix, remix, workout, fitness, high energy, bollywood',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bombaybeats',
        name: 'Bombaybeats',
        url_resolved: 'https://strmreg.1.fm/bombaybeats_mobile_mp3',
        favicon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/1.FM_Logo.svg/512px-1.FM_Logo.svg.png',
        country: 'India',
        tags: 'dj remix, remix, bombaybeats, 1.fm, dance, hits',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-air-rainbow-lucknow',
        name: 'AIR FM Rainbow Lucknow',
        url_resolved: 'https://radio.wavespb.com/live/81c465a355a1ea65/81c465a355a1ea65.m3u8',
        favicon: 'fm_rainbow_logo.jpg',
        country: 'India',
        tags: 'air, rainbow fm, lucknow, hindi, entertainment',
        lastcheckok: 1
    },
    {
        stationuuid: '6dea9436-96bd-480a-adf6-ec44038f7235',
        name: 'Radio Mirchi Lucknow',
        url_resolved: 'https://stream.zeno.fm/wgaznsmt92quv',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/05/radio-mirchi-hindi-fm.jpg',
        country: 'India',
        tags: 'hindi, mirchi, lucknow, bollywood',
        lastcheckok: 1
    },
    {
        stationuuid: 'e928bf7b-7de2-4447-87ec-369d1be1b9f5',
        name: 'BOLLYWOOD GAANE PURANE',
        url_resolved: 'https://stream.zeno.fm/6n6ewddtad0uv',
        favicon: 'https://mytuner.global.ssl.fastly.net/media/tvos_radios/ppqbgfej6skx.jpeg',
        country: 'India',
        tags: 'retro, oldies, bollywood gaane purane, hindi',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-classic-radio-bhakti-sangeet',
        name: 'CLASSIC RADIO BHAKTI SANGEET',
        url_resolved: 'http://ibadat.out.airtime.pro:8000/ibadat_a',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'classic radio bhakti sangeet, bhakti, sangeet, devotional, bhajan, classic',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bhakti-world-hanuman',
        name: 'BHAKTI WORLD - HANUMAN',
        url_resolved: 'http://2bhanuman.out.airtime.pro:8000/2bhanuman_a',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'bhakti, hanuman, devotional, hindi',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bhakti-world-krishna',
        name: 'BHAKTI WORLD - KRISHNA',
        url_resolved: 'http://millenniumhits.out.airtime.pro:8000/millenniumhits_a',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'bhakti, krishna, sangeet, hindi',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-2b-radio-sangam-shiva',
        name: '2B! RADIO SANGAM SHIVA',
        url_resolved: 'http://hot.out.airtime.pro:8000/hot_a',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'bhakti, shiva, sangam, spiritual',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bhaktiworld-bhagavad-gita',
        name: 'Bhaktiworld Media Bhagavad Gita',
        url_resolved: 'http://radio2bindia.out.airtime.pro:8000/radio2bindia_a',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'bhaktiworld media bhagavad gita, bhagavad gita, gita, bhakti, devotional',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-bhagavad-gita-radio',
        name: 'Bhagavad Gita Radio',
        url_resolved: 'https://radio.shaivam.org/listen/shiva-tattvam/radio.mp3',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'bhagavad gita radio, bhagavad gita, gita, devotional, mantra',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-2b-radio-sangam-meditation',
        name: '2B! Radio Sangam Meditation',
        url_resolved: 'https://streaming.positivity.radio/pr/posimeditation/icecast.audio',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/06/bhakthisudha-hindi.jpg',
        country: 'India',
        tags: 'bhakti, meditation, sangam, spiritual, peace',
        lastcheckok: 1
    },
    {
        stationuuid: '354a6477-586d-42f9-9d17-b89631882f0c',
        name: 'RADIO GAANA',
        url_resolved: 'https://sp14.instainternet.com/8044/stream',
        favicon: 'https://radiohotstar.com/logo2.png',
        country: 'India',
        tags: 'hindi, bollywood, music, gaana, hits',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-gazal-radio-london',
        name: 'GAZAL RADIO LONDON',
        url_resolved: 'https://streaming.webhostnepal.com/8018/stream',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/10/gazal-radio-london-uk.png',
        country: 'India',
        tags: 'ghazal, gazal, hindi, poetry, classic',
        lastcheckok: 1
    },
    {
        stationuuid: '333d99b7-cbe5-4555-b372-eef02f1658f0',
        name: 'Rocker Radio Geetmala',
        url_resolved: 'https://stream.zeno.fm/du9443htcfhvv',
        favicon: 'https://zeno.fm/static/icons/apple-icon-120x120.png',
        country: 'India',
        tags: 'geetmala, retro, hindi, bollywood',
        lastcheckok: 1
    },
    {
        stationuuid: 'custom-vividh-bharati',
        name: 'VIVIDH BHARATI AIR',
        url_resolved: 'https://air.pc.cdn.bitgravity.com/air/live/pbaudio001/playlist.m3u8',
        favicon: 'vividh_bharti_logo.png',
        country: 'India',
        tags: 'hindi, vividh bharati, air, bollywood, oldies',
        lastcheckok: 1
    },
    {
        stationuuid: 'f93276cc-5c5d-4000-8587-2b7a3b89ec9c',
        name: 'INDIANLINKRADIO',
        url_resolved: 'https://indianlink1.radioca.st/;',
        favicon: 'https://radiosindia.com/images/indianlinkradio.jpg',
        country: 'India',
        tags: 'indianlink, hindi, radio',
        lastcheckok: 1
    },
    {
        stationuuid: '5b7687b7-7bef-40ac-b854-81a89c011610',
        name: 'DIVERSE FM',
        url_resolved: 'https://carol.epichosts.co.uk:8570/;',
        favicon: 'https://onlineradiohub.com/wp-content/uploads/2023/05/diverse-fm-hindi.jpg',
        country: 'India',
        tags: 'hindi, radio, music, diverse fm',
        lastcheckok: 1
    }
];

function getIndiaTopPriorityRank(station) {
    if (!station || !station.name) return -1;
    const n = station.name.trim().toLowerCase();
    for (let i = 0; i < TOP_INDIA_FEATURED_STATIONS.length; i++) {
        const target = TOP_INDIA_FEATURED_STATIONS[i].name.toLowerCase();
        if (n === target || n.replace(/\s+/g, '') === target.replace(/\s+/g, '')) {
            return i;
        }
    }
    return -1;
}

const RAINBOW_LUCKNOW_INDEX = TOP_INDIA_FEATURED_STATIONS.findIndex(
    s => (s.name || '').trim().toLowerCase() === 'air fm rainbow lucknow'
);
const MIRCHI_LUCKNOW_INDEX = TOP_INDIA_FEATURED_STATIONS.findIndex(
    s => (s.name || '').trim().toLowerCase() === 'radio mirchi lucknow'
);
const SANGAM_SHIVA_INDEX = TOP_INDIA_FEATURED_STATIONS.findIndex(
    s => (s.name || '').trim().toLowerCase() === '2b! radio sangam shiva'
);
const GAZAL_RADIO_LONDON_INDEX = TOP_INDIA_FEATURED_STATIONS.findIndex(
    s => (s.name || '').trim().toLowerCase() === 'gazal radio london'
);
const CUSTOM_BOLLYWOOD_UUID_SET = new Set(CUSTOM_BOLLYWOOD_STATIONS.map(s => s.stationuuid));
const STATIONS_BEFORE_RAINBOW_LUCKNOW = [
    'chakdeindia',
    'myclubremix',
    'anbufmhindi',
    'radiomanpasand',
    'bollywoodbeyond',
    'bollywoodworkout',
    'bombaybeats'
];
const STATIONS_BEFORE_BOLLYWOOD_GAANE_PURANE = [
    'bollywooddance',
    'harmandj'
];
const STATIONS_AFTER_SANGAM_SHIVA = [
    'bhaktiworldmediabhagavadgita',
    'bhagavadgitaradio',
    '2bradiosangammeditation',
    'bhaktisudha',
    'bhaktisagardurgamaa'
];

function isBollywoodStation(station) {
    if (!station) return false;
    if (station.stationuuid && CUSTOM_BOLLYWOOD_UUID_SET.has(station.stationuuid)) return true;
    const name = (station.name || '').toLowerCase();
    const tags = (station.tags || '').toLowerCase();
    return name.includes('bollywood') || tags.includes('bollywood');
}

// Language series helper for India category:
// Top featured before AIR FM Rainbow Lucknow (including prioritized pre-Rainbow Lucknow list) -> AIR FM Rainbow Lucknow & Radio Mirchi Lucknow -> BOLLYWOOD_DANCE & HARMAN DJ -> BOLLYWOOD GAANE PURANE .. 2B! RADIO SANGAM SHIVA -> prioritized post-Shiva Bhakti stations -> remaining featured before Gazal Radio London -> All Bollywood stations -> Gazal Radio London & remaining featured -> 1. Hindi, 2. Bhakti, 3. News, 4. Bangla, 5. Bhojpuri, 6. Punjabi, 7. Tamil, 8. Telugu, 9. Other Languages
function getIndiaSeriesRank(station) {
    if (!station) return 99;

    const normName = normalizeStationNameForDedup(station.name);
    const beforeRainbowIdx = STATIONS_BEFORE_RAINBOW_LUCKNOW.indexOf(normName);
    if (beforeRainbowIdx !== -1) {
        return -1950 + beforeRainbowIdx;
    }

    const beforeGaaneIdx = STATIONS_BEFORE_BOLLYWOOD_GAANE_PURANE.indexOf(normName);
    if (beforeGaaneIdx !== -1) {
        return -1905 + beforeGaaneIdx;
    }

    const afterSangamIdx = normName === 'bhakthisudha'
        ? STATIONS_AFTER_SANGAM_SHIVA.indexOf('bhaktisudha')
        : STATIONS_AFTER_SANGAM_SHIVA.indexOf(normName);
    if (afterSangamIdx !== -1) {
        return -1850 + afterSangamIdx;
    }

    const topIdx = getIndiaTopPriorityRank(station);
    const bollywood = isBollywoodStation(station);

    if (topIdx !== -1) {
        if (RAINBOW_LUCKNOW_INDEX !== -1 && topIdx < RAINBOW_LUCKNOW_INDEX) {
            return -2000 + topIdx;
        }
        if (MIRCHI_LUCKNOW_INDEX !== -1 && topIdx <= MIRCHI_LUCKNOW_INDEX) {
            return -1920 + topIdx;
        }
        if (SANGAM_SHIVA_INDEX !== -1 && topIdx <= SANGAM_SHIVA_INDEX) {
            return -1900 + topIdx;
        }
        if (GAZAL_RADIO_LONDON_INDEX === -1 || topIdx < GAZAL_RADIO_LONDON_INDEX) {
            return -1800 + topIdx;
        }
        if (topIdx > GAZAL_RADIO_LONDON_INDEX && bollywood) {
            return -1500 + topIdx;
        }
        return -1000 + topIdx;
    }

    if (bollywood) {
        return (station.stationuuid && CUSTOM_BOLLYWOOD_UUID_SET.has(station.stationuuid)) ? -1300 : -1200;
    }

    const name = (station.name || '').toLowerCase();
    const tags = (station.tags || '').toLowerCase();

    // 1: Hindi
    if (tags.includes('hindi') || name.includes('hindi') || tags.includes('vividh bharati') || name.includes('vividh bharati')) {
        if (tags.includes('bhakti') || name.includes('bhakti') || tags.includes('bhajan') || tags.includes('devotional')) {
            return 2;
        }
        if (tags.includes('news') || name.includes('news') || tags.includes('samachar')) {
            return 3;
        }
        return 1;
    }
    // 2: Bhakti
    if (tags.includes('bhakti') || name.includes('bhakti') || tags.includes('devotional') || tags.includes('bhajan') || tags.includes('gita') || name.includes('gita') || tags.includes('shiva') || tags.includes('aarti') || tags.includes('kirtan') || tags.includes('mantra')) {
        return 2;
    }
    // 3: News
    if (tags.includes('news') || name.includes('news') || tags.includes('samachar') || tags.includes('khabar')) {
        return 3;
    }
    // 4: Bangla
    if (tags.includes('bangla') || name.includes('bangla') || tags.includes('bengali') || name.includes('bengali') || tags.includes('rabindra') || tags.includes('kolkata')) {
        return 4;
    }
    // 5: Bhojpuri
    if (tags.includes('bhojpuri') || name.includes('bhojpuri') || tags.includes('bhojburi') || name.includes('bhojburi') || tags.includes('bihar')) {
        return 5;
    }
    // 6: Punjabi (Panjabi)
    if (tags.includes('punjabi') || name.includes('punjabi') || tags.includes('panjabi') || name.includes('panjabi') || tags.includes('gurbani')) {
        return 6;
    }
    // 7: Tamil
    if (tags.includes('tamil') || name.includes('tamil') || tags.includes('chennai') || tags.includes('kodaikanal') || tags.includes('nagercoil') || tags.includes('madurai')) {
        return 7;
    }
    // 8: Telugu (Telgu)
    if (tags.includes('telugu') || name.includes('telugu') || tags.includes('telgu') || name.includes('telgu') || tags.includes('hyderabad') || tags.includes('visakhapatnam') || tags.includes('tirupati') || tags.includes('kothagudem') || tags.includes('kadapa') || tags.includes('markapur')) {
        return 8;
    }
    // 9: Other languages & other genres
    return 9;
}

function normalizeStationNameForDedup(name) {
    if (!name || typeof name !== 'string') return '';
    return name.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
}

function normalizeStreamUrlForDedup(url) {
    if (!url || typeof url !== 'string') return '';
    let clean = url.trim().toLowerCase();
    if (!clean) return '';
    clean = clean.replace(/^https?:\/\//, '');
    clean = clean.replace(/^stream-\d+\.zeno\.fm\//, 'stream.zeno.fm/');
    const hashIdx = clean.indexOf('#');
    if (hashIdx !== -1) clean = clean.slice(0, hashIdx);
    const qIdx = clean.indexOf('?');
    let basePart = qIdx !== -1 ? clean.slice(0, qIdx) : clean;
    let queryPart = qIdx !== -1 ? clean.slice(qIdx + 1) : '';
    basePart = basePart.replace(/^([^/]+):(?:80|443)(?=\/|$)/, '$1');
    basePart = basePart.replace(/\/?;+$/, '').replace(/\/+$/, '');
    if (queryPart) {
        const keptParams = queryPart
            .split('&')
            .filter(p => p && !/^(?:rj-ttl|rj-tok|zt|aw_0_|_=|cb=|nocache=)/i.test(p));
        queryPart = keptParams.join('&');
    }
    return queryPart ? `${basePart}?${queryPart}` : basePart;
}

function organizeIndiaStationsBySeries(stations) {
    // Ensure the top 12 featured stations are present at the beginning
    const combined = [...TOP_INDIA_FEATURED_STATIONS, ...stations];
    const seenUuids = new Set();
    const seenNames = new Set();
    const seenUrls = new Set();
    const deduped = [];

    for (const s of combined) {
        if (!s) continue;
        const normName = normalizeStationNameForDedup(s.name);
        const normUrl = normalizeStreamUrlForDedup(s.url_resolved || s.url);
        const uuid = s.stationuuid ? String(s.stationuuid).trim().toLowerCase() : '';
        if ((normName && seenNames.has(normName)) || (normUrl && seenUrls.has(normUrl)) || (uuid && seenUuids.has(uuid))) {
            continue;
        }
        if (normName) seenNames.add(normName);
        if (normUrl) seenUrls.add(normUrl);
        if (uuid) seenUuids.add(uuid);
        deduped.push(s);
    }

    return deduped.sort((a, b) => getIndiaSeriesRank(a) - getIndiaSeriesRank(b));
}

let latestFetchRequestId = 0;
let activeFetchController = null;

async function fetchRadioBrowserJson(pathAndQuery, externalSignal = null) {
    for (let attempt = 0; attempt < API_ENDPOINTS.length; attempt++) {
        if (externalSignal && externalSignal.aborted) return null;
        const endpointIndex = (currentApiIndex + attempt) % API_ENDPOINTS.length;
        const base = API_ENDPOINTS[endpointIndex];
        const mirrorController = typeof AbortController !== 'undefined' ? new AbortController() : null;
        let timeoutId = null;
        const onExternalAbort = () => {
            if (mirrorController) mirrorController.abort();
        };

        if (mirrorController) {
            timeoutId = setTimeout(() => mirrorController.abort(), 4500);
            if (externalSignal) {
                externalSignal.addEventListener('abort', onExternalAbort, { once: true });
            }
        }

        try {
            const fetchOpts = mirrorController ? { signal: mirrorController.signal } : {};
            const resp = await fetch(`${base}${pathAndQuery}`, fetchOpts);
            if (!resp.ok) continue;
            const data = await resp.json();
            if (externalSignal && externalSignal.aborted) return null;
            if (Array.isArray(data)) {
                currentApiIndex = endpointIndex;
                API_BASE = base;
                cacheApiStationLogos(data);
                if (enrichStationsWithOriginalLogos(currentPlaylist)) {
                    try {
                        localStorage.setItem('fm_playlist', JSON.stringify(currentPlaylist));
                    } catch (e) {}
                    if (typeof renderPlaylist === 'function') renderPlaylist();
                }
                return data;
            }
        } catch (err) {
            if (externalSignal && externalSignal.aborted) return null;
            console.warn(`Radio API mirror failed (${base}):`, err);
        } finally {
            if (timeoutId) clearTimeout(timeoutId);
            if (externalSignal) {
                externalSignal.removeEventListener('abort', onExternalAbort);
            }
        }
    }
    return null;
}

// Clear any previously cached auto-removed stream URLs so active stations are never hidden
try {
    localStorage.removeItem('fm_unplayable_stream_urls_v1');
} catch (e) {}

const INDIAN_LANGUAGE_PATTERN = /\b(hindi|tamil|telugu|telgu|bengali|bangla|marathi|gujarati|kannada|malayalam|punjabi|panjabi|bhojpuri|bhojburi|odia|oriya|assamese|urdu|sanskrit|kashmiri|konkani|manipuri|nepali|sindhi|maithili|dogri|santali|tulu|rajasthani|haryanvi|chhattisgarhi|marwari|bodo|indian|bhangra)\b/i;
const OUTSIDE_INDIA_LANGUAGE_PATTERN = /\b(spanish|español|espanol|french|français|francais|german|deutsch|arabic|russian|chinese|mandarin|cantonese|japanese|korean|portuguese|português|italian|italiano|dutch|nederlands|turkish|polish|indonesian|thai|vietnamese|persian|farsi|sinhala|sinhalese|malay|swedish|norwegian|danish|finnish|greek|hebrew|ukrainian|czech|hungarian|romanian|swahili|tagalog|afrikaans|creole|caribbean|fijian|latin|latinoamerica)\b/i;

function isOutsideIndiaLanguageStation(station) {
    if (!station) return true;
    const uuid = (station.stationuuid || '').toLowerCase();
    if (uuid === 'custom-wion-live-tv') return false;

    const lang = (station.language || '').trim();
    const tags = (station.tags || '').trim();
    const name = (station.name || '').trim();

    if (OUTSIDE_INDIA_LANGUAGE_PATTERN.test(lang) || OUTSIDE_INDIA_LANGUAGE_PATTERN.test(tags) || OUTSIDE_INDIA_LANGUAGE_PATTERN.test(name)) {
        return true;
    }
    if (lang && !INDIAN_LANGUAGE_PATTERN.test(lang)) {
        if (!INDIAN_LANGUAGE_PATTERN.test(tags) && !INDIAN_LANGUAGE_PATTERN.test(name)) {
            return true;
        }
    }
    if (!lang && /\benglish\b/i.test(tags)) {
        const combined = `${tags} ${name}`;
        if (!INDIAN_LANGUAGE_PATTERN.test(combined) && !/\b(bollywood|bhakti|ghazal|gazal|akashvani|air|vividh\s*bharati)\b/i.test(combined)) {
            return true;
        }
    }
    return false;
}

const ISLAMIC_STATION_PATTERN = /\b(islam|islamic|islamia|islámica|islamico|quran|qur'an|quraan|koran|coran|naat|nasheed|muslim|masjid|mosque|hadith|sunnah|salafi|makkah|mecca|madina|madani|ramadan|ramazan|ramzan|shia|sunni|dawah|darul\s*uloom|ahl-?e-?hadith|madrasa|tafsir|tilawat|adhan)\b/i;

function isIslamicStation(station) {
    if (!station) return false;
    const name = (station.name || '').trim();
    const tags = (station.tags || '').trim();
    return ISLAMIC_STATION_PATTERN.test(name) || ISLAMIC_STATION_PATTERN.test(tags);
}

function filterStationsList(stationsList, country = '', tag = '') {
    if (!Array.isArray(stationsList)) return [];
    const seenUuids = new Set();
    const seenNames = new Set();
    const seenUrls = new Set();
    const lowerTag = (tag || '').trim().toLowerCase();
    return stationsList.filter(station => {
        if (!station) return false;
        // Only include active stations verified by server check
        if (station.lastcheckok !== 1 && station.lastcheckok !== undefined) return false;

        const rawName = station.name || '';
        // Exclude permanently blocked stations (Jesus, DD News, DD National HD)
        if (isPermanentlyExcludedStation(station)) {
            return false;
        }

        // User-defined Block Radio station name filter
        if (isNameBlocked(rawName)) {
            return false;
        }

        // Exclude out-of-India language, Islamic, London, Bangladesh, and China radio stations in India mode
        if (currentMode === 'India' || country === 'India') {
            if (isOutsideIndiaLanguageStation(station) || isIslamicStation(station)) {
                return false;
            }
            const sCountry = (station.country || '').toLowerCase();
            const sName = (station.name || '').toLowerCase();
            const sTags = (station.tags || '').toLowerCase();

            // Explicit exception for Gazal Radio London
            if (sName !== 'gazal radio london' && sName !== 'gazal radio london uk') {
                if (sCountry.includes('bangladesh') || sCountry.includes('china')) {
                    return false;
                }
                if (sName.includes('bangladesh') || sName.includes('china') || sName.includes('chinese')) {
                    return false;
                }
                if (sTags.includes('bangladesh') || sTags.includes('china')) {
                    return false;
                }
                if (lowerTag !== 'bollywood' && lowerTag !== 'punjabi' && lowerTag !== 'panjabi' && !isBollywoodStation(station)) {
                    if (sCountry.includes('uk') || sCountry.includes('united kingdom')) {
                        return false;
                    }
                    if (sName.includes('london') || sName.includes('landon')) {
                        return false;
                    }
                    if (sTags.includes('london')) {
                        return false;
                    }
                }
            }
        }

        const streamUrl = station.url_resolved || station.url;
        if (!streamUrl || typeof streamUrl !== 'string' || !streamUrl.trim()) return false;

        const normUuid = station.stationuuid ? String(station.stationuuid).trim().toLowerCase() : '';
        const normName = normalizeStationNameForDedup(station.name);
        const normUrl = normalizeStreamUrlForDedup(streamUrl);

        if (normUuid && seenUuids.has(normUuid)) return false;
        if (normName && seenNames.has(normName)) return false;
        if (normUrl && seenUrls.has(normUrl)) return false;

        if (normUuid) seenUuids.add(normUuid);
        if (normName) seenNames.add(normName);
        if (normUrl) seenUrls.add(normUrl);

        return true;
    });
}

function isSameStation(a, b) {
    if (!a || !b) return false;
    if (a.stationuuid && b.stationuuid && a.stationuuid === b.stationuuid) return true;
    const urlA = normalizeStreamUrlForDedup(a.url_resolved || a.url);
    const urlB = normalizeStreamUrlForDedup(b.url_resolved || b.url);
    if (urlA && urlB && urlA === urlB) return true;
    const nameA = normalizeStationNameForDedup(a.name);
    const nameB = normalizeStationNameForDedup(b.name);
    if (nameA && nameB && nameA === nameB) return true;
    return false;
}

function stationMatchesKeywords(station, keywords) {
    if (!station) return false;
    const text = `${station.name || ''} ${station.tags || ''} ${station.language || ''}`.toLowerCase();
    return keywords.some(kw => text.includes(kw));
}

async function fetchMergedApiPaths(paths, signal) {
    const uniquePaths = Array.from(new Set(paths.filter(Boolean)));
    const results = await Promise.all(uniquePaths.map(p => fetchRadioBrowserJson(p, signal)));
    if (signal && signal.aborted) return null;
    const merged = [];
    for (const r of results) {
        if (Array.isArray(r)) merged.push(...r);
    }
    return merged;
}

async function resolveStationsForQuery(queryPath, indiaFallbackPath, query, country, tag, signal) {
    const lowerTag = tag.toLowerCase();
    const lowerQuery = query.toLowerCase();
    const isIndiaContext = country === 'India' || currentMode === 'India';

    if (lowerTag === 'ghazal' || lowerTag === 'gazal' || lowerQuery.includes('ghazal') || lowerQuery.includes('gazal')) {
        const apiRes = await fetchMergedApiPaths([
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&tag=ghazal`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&name=ghazal`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&name=gazal`,
            `/stations/search?limit=50&order=clickcount&reverse=true&hidebroken=true&name=jagjit`
        ], signal);
        if (apiRes === null) return null;
        const customGhazals = [
            ...CUSTOM_GHAZAL_STATIONS,
            ...[...CUSTOM_BOLLYWOOD_STATIONS, ...CUSTOM_PUNJABI_STATIONS].filter(s =>
                stationMatchesKeywords(s, ['ghazal', 'gazal', 'jagjit'])
            )
        ];
        return [...customGhazals, ...apiRes];
    } else if (lowerTag === 'hindi' || (lowerTag !== 'bollywood' && lowerQuery.includes('hindi'))) {
        const paths = [queryPath];
        if (isIndiaContext) {
            paths.push(`/stations/search?limit=${DEFAULT_LIMIT}&order=clickcount&reverse=true&hidebroken=true&country=India&language=hindi`);
            paths.push(`/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&tag=hindi`);
        }
        const apiRes = await fetchMergedApiPaths(paths, signal);
        if (apiRes === null) return null;
        const filteredApi = isIndiaContext
            ? apiRes.filter(s => !stationMatchesKeywords(s, ['tamil', 'telugu', 'malayalam', 'kannada', 'bangla', 'bengali', 'bhojpuri', 'marathi', 'gujarati']) || stationMatchesKeywords(s, ['hindi']))
            : apiRes;
        return [...CUSTOM_HINDI_STATIONS, ...filteredApi];
    } else if (lowerTag === 'bhakti' || lowerTag === 'devotional' || lowerQuery.includes('bhakti')) {
        const paths = [
            queryPath,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&country=India&tag=devotional`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&tag=bhakti`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&tag=bhajan`
        ];
        const apiRes = await fetchMergedApiPaths(paths, signal);
        if (apiRes === null) return null;
        const bhaktiKeywords = ['bhakti', 'devotional', 'bhajan', 'aarti', 'kirtan', 'mantra', 'gita', 'shiva', 'krishna', 'hanuman', 'ganesh', 'sai', 'ram', 'durga', 'spiritual', 'vedic', 'satsang', 'temple'];
        const filteredApi = apiRes.filter(s => stationMatchesKeywords(s, bhaktiKeywords));
        return [...CUSTOM_BHAKTI_STATIONS, ...filteredApi];
    } else if (lowerTag === 'news' || (isIndiaContext && (lowerTag.includes('news') || lowerQuery.includes('news')))) {
        if (isIndiaContext) {
            const apiRes = await fetchMergedApiPaths([
                `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&country=India&tag=news`,
                `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&country=India&name=news`,
                `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&country=India&name=samachar`
            ], signal);
            if (apiRes === null) return null;
            const isKolkataStation = (s) => stationMatchesKeywords(s, ['kolkata', 'calcutta']);
            const newsKeywords = ['news', 'samachar', 'khabar', 'aaj tak', 'zee', 'ndtv', 'abp', 'wion', 'republic', 'dd india', 'fm gold', 'akashvani', 'all india radio', 'bbc', 'times'];
            const filteredApi = apiRes.filter(s => stationMatchesKeywords(s, newsKeywords) && !isKolkataStation(s));
            const airNews = CUSTOM_AIR_STATIONS.filter(s => stationMatchesKeywords(s, ['news', 'fm gold']) && !isKolkataStation(s));
            const customIndiaNews = CUSTOM_NEWS_STATIONS.filter(s => !isKolkataStation(s));
            return [...customIndiaNews, ...airNews, ...filteredApi];
        }
        const resp = (await fetchRadioBrowserJson(queryPath, signal)) || [];
        return [...CUSTOM_WORLD_NEWS_STATIONS, ...CUSTOM_US_NEWS_STATIONS, ...CUSTOM_BBC_UK_NEWS_STATIONS, ...CUSTOM_EURO_NEWS_STATIONS, ...CUSTOM_NEWS_STATIONS, ...resp];
    } else if (lowerTag === 'bangla' || lowerTag === 'bengali' || lowerQuery.includes('bangla') || lowerQuery.includes('bengali')) {
        const apiRes = await fetchMergedApiPaths([
            queryPath,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&country=India&tag=bengali`,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&country=India&language=bengali`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&tag=bangla`
        ], signal);
        if (apiRes === null) return null;
        const filteredApi = apiRes.filter(s => stationMatchesKeywords(s, ['bangla', 'bengali', 'kolkata', 'rabindra', 'siliguri', 'geetanjali', 'maitree']));
        return [...CUSTOM_BANGLA_STATIONS, ...filteredApi];
    } else if (lowerTag === 'bhojpuri' || lowerTag === 'bhojburi' || lowerQuery.includes('bhojpuri') || lowerQuery.includes('bhojburi')) {
        const apiRes = await fetchMergedApiPaths([
            queryPath,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&tag=bhojpuri`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&name=bhojpuri`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&language=bhojpuri`
        ], signal);
        if (apiRes === null) return null;
        const filteredApi = apiRes.filter(s => stationMatchesKeywords(s, ['bhojpuri', 'bhojburi', 'bihar', 'purvanchal']));
        return [...CUSTOM_BHOJPURI_STATIONS, ...filteredApi];
    } else if (lowerTag === 'punjabi' || lowerTag === 'panjabi' || lowerQuery.includes('punjabi') || lowerQuery.includes('panjabi')) {
        const apiRes = await fetchMergedApiPaths([
            queryPath,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&tag=punjabi`,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&language=punjabi`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&name=punjabi`
        ], signal);
        if (apiRes === null) return null;
        const filteredApi = apiRes.filter(s => stationMatchesKeywords(s, ['punjabi', 'panjabi', 'bhangra', 'gurbani', 'punjab', 'amritsar', 'jalandhar', 'ludhiana', 'chandigarh']));
        return [...CUSTOM_PUNJABI_STATIONS, ...filteredApi];
    } else if (lowerTag === 'tamil' || lowerQuery.includes('tamil')) {
        const apiRes = await fetchMergedApiPaths([
            queryPath,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&tag=tamil`,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&language=tamil`
        ], signal);
        if (apiRes === null) return null;
        const filteredApi = apiRes.filter(s => stationMatchesKeywords(s, ['tamil', 'chennai', 'madurai', 'coimbatore', 'kodaikanal', 'nagercoil', 'kollywood']));
        return [...CUSTOM_TAMIL_STATIONS, ...filteredApi];
    } else if (lowerTag === 'telugu' || lowerTag === 'telgu' || lowerQuery.includes('telugu') || lowerQuery.includes('telgu')) {
        const apiRes = await fetchMergedApiPaths([
            queryPath,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&tag=telugu`,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&language=telugu`
        ], signal);
        if (apiRes === null) return null;
        const filteredApi = apiRes.filter(s => stationMatchesKeywords(s, ['telugu', 'telgu', 'hyderabad', 'visakhapatnam', 'tirupati', 'vijayawada', 'tollywood']));
        return [...CUSTOM_TELUGU_STATIONS, ...filteredApi];
    } else if (lowerTag === 'other' || lowerTag.includes('other laguage') || lowerTag.includes('other language') || lowerTag === 'other languages') {
        const apiRes = await fetchMergedApiPaths([
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&country=India&tag=marathi`,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&country=India&tag=kannada`,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&country=India&tag=malayalam`,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&country=India&tag=gujarati`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&tag=marathi`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&tag=kannada`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&tag=malayalam`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&tag=gujarati`,
            indiaFallbackPath
        ], signal);
        if (apiRes === null) return null;
        const otherLangKeywords = ['marathi', 'kannada', 'malayalam', 'gujarati', 'odia', 'oriya', 'assamese', 'konkani', 'kashmiri', 'manipuri', 'nepali', 'sanskrit', 'sindhi', 'urdu', 'rajasthani', 'haryanvi', 'maithili', 'dogri', 'santali', 'tulu', 'bengaluru', 'kerala', 'pune', 'kolhapur', 'kochi', 'manjeri', 'ananthapuri', 'ahmedabad', 'surat', 'guwahati', 'bhubaneswar'];
        const mainLangExclusions = ['tamil', 'telugu', 'telgu', 'bangla', 'bengali', 'bhojpuri', 'punjabi', 'panjabi'];
        const filteredApi = apiRes.filter(s =>
            stationMatchesKeywords(s, otherLangKeywords) &&
            !stationMatchesKeywords(s, mainLangExclusions)
        );
        const otherFromAir = CUSTOM_AIR_STATIONS.filter(s =>
            stationMatchesKeywords(s, ['marathi', 'kannada', 'malayalam', 'gujarati', 'odia', 'assamese', 'kolhapur', 'pune', 'bengaluru', 'ananthapuri']) &&
            !stationMatchesKeywords(s, ['hindi', 'tamil', 'telugu'])
        );
        return [...CUSTOM_OTHER_LANGUAGES_STATIONS, ...otherFromAir, ...filteredApi];
    } else if (lowerTag === 'regional' || lowerQuery.includes('regional')) {
        const apiRes = await fetchMergedApiPaths([
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&country=India&tag=tamil`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&country=India&tag=telugu`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&country=India&tag=malayalam`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&country=India&tag=kannada`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&country=India&tag=marathi`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&country=India&tag=bangla`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&country=India&tag=punjabi`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&country=India&tag=gujarati`,
            indiaFallbackPath
        ], signal);
        if (apiRes === null) return null;
        const regionalKeywords = ['regional', 'tamil', 'telugu', 'telgu', 'bangla', 'bengali', 'bhojpuri', 'punjabi', 'panjabi', 'marathi', 'kannada', 'malayalam', 'gujarati', 'odia', 'oriya', 'assamese', 'konkani', 'kashmiri', 'manipuri', 'rajasthani', 'haryanvi', 'urdu', 'nepali'];
        const filteredApi = apiRes.filter(s => stationMatchesKeywords(s, regionalKeywords));
        return [
            ...CUSTOM_TAMIL_STATIONS,
            ...CUSTOM_TELUGU_STATIONS,
            ...CUSTOM_OTHER_LANGUAGES_STATIONS,
            ...CUSTOM_BANGLA_STATIONS,
            ...CUSTOM_BHOJPURI_STATIONS,
            ...CUSTOM_PUNJABI_STATIONS,
            ...filteredApi
        ];
    } else if (lowerTag === 'bollywood' || lowerQuery.includes('bollywood')) {
        const globalBollywoodTagPath = `/stations/search?limit=${DEFAULT_LIMIT}&order=clickcount&reverse=true&hidebroken=true&tag=bollywood`;
        const globalBollywoodNamePath = `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&name=bollywood`;
        const apiRes = await fetchMergedApiPaths([queryPath, globalBollywoodTagPath, globalBollywoodNamePath], signal);
        if (apiRes === null) return null;
        const bollywoodCustomPool = [
            ...CUSTOM_BOLLYWOOD_STATIONS,
            ...[...CUSTOM_HINDI_STATIONS, ...CUSTOM_DJ_REMIX_STATIONS, ...CUSTOM_SINGER_STATIONS].filter(s =>
                stationMatchesKeywords(s, ['bollywood'])
            )
        ];
        return [...bollywoodCustomPool, ...apiRes];
    } else if (lowerTag === 'dj remix' || lowerTag === 'remix' || lowerQuery.includes('remix') || lowerQuery.includes('dj')) {
        const apiRes = await fetchMergedApiPaths([
            queryPath,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&country=India&tag=remix`,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&country=India&tag=dj`,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&country=India&tag=dance`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&tag=bollywood&name=remix`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&country=India&name=dj`
        ], signal);
        if (apiRes === null) return null;
        const remixKeywords = ['dj', 'remix', 'club', 'dance', 'party', 'workout', 'beats', 'mashup', 'edm'];
        const filteredApi = apiRes.filter(s => stationMatchesKeywords(s, remixKeywords));
        return [...CUSTOM_DJ_REMIX_STATIONS, ...filteredApi];
    } else if (lowerTag === 'singer' || lowerQuery.includes('singer') || lowerQuery.includes('sanu') || lowerQuery.includes('aziz') || lowerQuery.includes('shreya')) {
        const singerKeywords = ['kishore', 'rafi', 'lata', 'arijit', 'sanu', 'shreya', 'sonu', 'asha', 'alka', 'mukesh', 'udit', 'jagjit', 'aziz', 'singh', 'singer', 'vishal shekhar', 'rahman', 'atif'];
        const apiRes = await fetchMergedApiPaths([
            queryPath,
            `/stations/search?limit=80&order=clickcount&reverse=true&hidebroken=true&name=kishore`,
            `/stations/search?limit=80&order=clickcount&reverse=true&hidebroken=true&name=rafi`,
            `/stations/search?limit=80&order=clickcount&reverse=true&hidebroken=true&name=lata`,
            `/stations/search?limit=80&order=clickcount&reverse=true&hidebroken=true&name=arijit`,
            `/stations/search?limit=80&order=clickcount&reverse=true&hidebroken=true&name=kumar%20sanu`,
            `/stations/search?limit=80&order=clickcount&reverse=true&hidebroken=true&name=shreya`,
            `/stations/search?limit=80&order=clickcount&reverse=true&hidebroken=true&name=sonu`,
            `/stations/search?limit=80&order=clickcount&reverse=true&hidebroken=true&name=mukesh`
        ], signal);
        if (apiRes === null) return null;
        const filteredSingerResp = apiRes.filter(s => {
            const sName = (s && s.name ? s.name : '').toLowerCase();
            if (/bollywood\s*sad\s*songs/i.test(sName) || /retro\s*bollywood\s*70s/i.test(sName)) return false;
            return stationMatchesKeywords(s, singerKeywords);
        });
        return [...CUSTOM_SINGER_STATIONS, ...filteredSingerResp];
    } else if (lowerTag === 'classic' || lowerTag === 'old' || lowerTag === 'retro' || lowerQuery.includes('classic') || lowerQuery.includes('old') || lowerQuery.includes('retro')) {
        const allCustom = [...CUSTOM_HINDI_STATIONS, ...CUSTOM_BOLLYWOOD_STATIONS, ...CUSTOM_BANGLA_STATIONS, ...CUSTOM_TAMIL_STATIONS, ...CUSTOM_SINGER_STATIONS, ...CUSTOM_GHAZAL_STATIONS, ...CUSTOM_AIR_STATIONS];
        const classicKeywords = ['classic', 'oldies', 'retro', '60s', '70s', '80s', '90s', 'evergreen', 'purane', 'vintage', 'golden'];
        const classicCustom = allCustom.filter(s => stationMatchesKeywords(s, classicKeywords));
        const apiRes = await fetchMergedApiPaths([
            queryPath,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&country=India&tag=retro`,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&country=India&tag=oldies`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&tag=retro&language=hindi`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&tag=oldies&language=hindi`
        ], signal);
        if (apiRes === null) return null;
        const filteredApi = apiRes.filter(s => stationMatchesKeywords(s, classicKeywords));
        return [...classicCustom, ...filteredApi];
    } else if (lowerTag === 'music' && isIndiaContext) {
        const musicCustomPool = [
            ...CUSTOM_HINDI_STATIONS,
            ...CUSTOM_BOLLYWOOD_STATIONS,
            ...CUSTOM_DJ_REMIX_STATIONS,
            ...CUSTOM_SINGER_STATIONS,
            ...CUSTOM_GHAZAL_STATIONS
        ].filter(s =>
            stationMatchesKeywords(s, ['music', 'pop', 'instrumental', 'melodies', 'hits', 'sangeet', 'indie']) &&
            !stationMatchesKeywords(s, ['news', 'tv'])
        );
        const apiRes = await fetchMergedApiPaths([
            queryPath,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&country=India&tag=pop`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&country=India&tag=instrumental`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&country=India&tag=indie`
        ], signal);
        if (apiRes === null) return null;
        const filteredApi = apiRes.filter(s => !stationMatchesKeywords(s, ['news', 'talk only', 'sport']));
        return [...musicCustomPool, ...filteredApi];
    } else if (lowerTag === 'air' || lowerTag === 'all india radio' || lowerTag === 'akashvani' || lowerTag.includes('rainbow') || /\bair\b/i.test(lowerQuery) || lowerQuery.includes('all india radio') || lowerQuery.includes('akashvani') || lowerQuery.includes('rainbow')) {
        const allCustom = [
            ...CUSTOM_HINDI_STATIONS,
            ...CUSTOM_NEWS_STATIONS,
            ...CUSTOM_BANGLA_STATIONS,
            ...CUSTOM_TAMIL_STATIONS,
            ...CUSTOM_TELUGU_STATIONS,
            ...CUSTOM_OTHER_LANGUAGES_STATIONS,
            ...CUSTOM_AIR_STATIONS
        ];
        const isAirStation = (s) => {
            if (!s) return false;
            const n = (s.name || '').toLowerCase();
            const t = (s.tags || '').toLowerCase();
            return /\bair\b/i.test(n) || /\bair\b/i.test(t)
                || n.includes('all india radio') || t.includes('all india radio')
                || n.includes('akashvani') || t.includes('akashvani')
                || n.includes('vividh bharati') || t.includes('vividh bharati')
                || n.includes('fm rainbow') || t.includes('rainbow');
        };
        const airCustom = allCustom.filter(isAirStation);
        const apiRes = await fetchMergedApiPaths([
            queryPath,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&country=India&name=akashvani`,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&country=India&name=all%20india%20radio`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&country=India&name=vividh`,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&country=India&name=rainbow`
        ], signal);
        if (apiRes === null) return null;
        let combined = [...CUSTOM_AIR_STATIONS, ...airCustom, ...apiRes.filter(isAirStation)];
        if (lowerQuery && lowerQuery !== 'air' && lowerQuery !== 'all india radio' && lowerQuery !== 'akashvani') {
            const qWords = lowerQuery.split(/\s+/).filter(Boolean);
            const filtered = combined.filter(s => {
                const name = (s.name || '').toLowerCase();
                const tags = (s.tags || '').toLowerCase();
                return qWords.every(w => name.includes(w) || tags.includes(w));
            });
            if (filtered.length > 0) {
                combined = filtered;
            }
        }
        return combined;
    } else if (lowerTag === 'pop' || lowerQuery.includes('pop')) {
        const resp = (await fetchRadioBrowserJson(queryPath, signal)) || [];
        return [...CUSTOM_GLOBAL_POP_STATIONS, ...resp];
    } else if (lowerTag === 'world news' || lowerQuery.includes('world news')) {
        const apiRes = await fetchMergedApiPaths([
            queryPath,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&tag=news`
        ], signal);
        if (apiRes === null) return null;
        return [...CUSTOM_WORLD_NEWS_STATIONS, ...CUSTOM_BBC_UK_NEWS_STATIONS, ...CUSTOM_EURO_NEWS_STATIONS, ...CUSTOM_US_NEWS_STATIONS, ...apiRes];
    } else if (lowerTag === 'usa' || lowerTag === 'us news' || lowerTag.includes('us ') || lowerQuery.includes('us news') || lowerTag.includes('usa') || lowerQuery.includes('usa')) {
        const apiRes = await fetchMergedApiPaths([
            queryPath,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&country=The%20United%20States%20Of%20America&tag=news`
        ], signal);
        if (apiRes === null) return null;
        return [...CUSTOM_US_NEWS_STATIONS, ...apiRes];
    } else if (lowerTag.includes('bbc') || lowerTag.includes('uk') || lowerTag.includes('british') || lowerQuery.includes('bbc')) {
        const apiRes = await fetchMergedApiPaths([
            queryPath,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&tag=news&name=bbc`
        ], signal);
        if (apiRes === null) return null;
        return [...CUSTOM_BBC_UK_NEWS_STATIONS, ...apiRes];
    } else if (lowerTag.includes('australia') || lowerQuery.includes('australia')) {
        const apiRes = await fetchMergedApiPaths([
            queryPath,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&country=Australia&tag=news`
        ], signal);
        if (apiRes === null) return null;
        return apiRes;
    } else if (lowerTag.includes('euro') || lowerQuery.includes('euro')) {
        const apiRes = await fetchMergedApiPaths([
            queryPath,
            `/stations/search?limit=100&order=clickcount&reverse=true&hidebroken=true&tag=news`
        ], signal);
        if (apiRes === null) return null;
        return [...CUSTOM_EURO_NEWS_STATIONS, ...apiRes];
    } else if (lowerTag === 'russian news' || lowerTag.includes('russian') || lowerQuery.includes('russian')) {
        const apiRes = await fetchMergedApiPaths([
            queryPath,
            `/stations/search?limit=150&order=clickcount&reverse=true&hidebroken=true&country=Russia&tag=news`
        ], signal);
        if (apiRes === null) return null;
        return apiRes;
    }

    let rawApiRes;
    if (!query && !tag && (country === 'India' || currentMode === 'India')) {
        rawApiRes = await fetchMergedApiPaths([
            queryPath,
            `/stations/search?limit=${DEFAULT_LIMIT}&order=clickcount&reverse=true&hidebroken=true&tag=bollywood`
        ], signal);
    } else {
        rawApiRes = await fetchRadioBrowserJson(queryPath, signal);
    }
    if (signal && signal.aborted) return null;
    if (rawApiRes === null && !(country === 'India' || currentMode === 'India')) {
        throw new Error('All Radio Browser API endpoints unreachable');
    }
    const apiRes = rawApiRes || [];
    if (country === 'India' || currentMode === 'India') {
        // Stations strictly in the requested series:
        // 1. Hindi, 2. Bhakti, 3. News, 4. Bangla, 5. Bhojpuri, 6. Punjabi, 7. Tamil, 8. Telugu, 9. Other Languages / Other
        const indiaSeriesCustom = [
            ...TOP_INDIA_FEATURED_STATIONS,
            ...CUSTOM_HINDI_STATIONS,
            ...CUSTOM_BOLLYWOOD_STATIONS,
            ...CUSTOM_BHAKTI_STATIONS,
            ...CUSTOM_NEWS_STATIONS,
            ...CUSTOM_BANGLA_STATIONS,
            ...CUSTOM_BHOJPURI_STATIONS,
            ...CUSTOM_PUNJABI_STATIONS,
            ...CUSTOM_TAMIL_STATIONS,
            ...CUSTOM_TELUGU_STATIONS,
            ...CUSTOM_OTHER_LANGUAGES_STATIONS,
            ...CUSTOM_SINGER_STATIONS,
            ...CUSTOM_GHAZAL_STATIONS,
            ...CUSTOM_DJ_REMIX_STATIONS,
            ...CUSTOM_AIR_STATIONS
        ];
        if (query || tag) {
            const matchedCustom = indiaSeriesCustom.filter(s => {
                let matchQ = true;
                let matchT = true;
                if (query) {
                    matchQ = (s.name && s.name.toLowerCase().includes(lowerQuery)) || (s.tags && s.tags.toLowerCase().includes(lowerQuery));
                }
                if (tag) {
                    matchT = s.tags && s.tags.toLowerCase().includes(lowerTag);
                }
                return matchQ && matchT;
            });
            return [...matchedCustom, ...apiRes];
        }
        // For the "ALL" stations view in India category, arrange in the exact series:
        // 1: Hindi, 2: Bhakti, 3: News, 4: Bangla, 5: Bhojpuri, 6: Punjabi, 7: Tamil, 8: Telugu, 9: Other Languages
        return organizeIndiaStationsBySeries([...indiaSeriesCustom, ...apiRes]);
    }
    return apiRes;
}

async function fetchStations(query = '', country = '', tag = '', autoPlay = false) {
    lastQuery = query;
    lastCountry = country;
    lastTag = tag;

    const fetchId = ++latestFetchRequestId;
    if (activeFetchController) {
        try { activeFetchController.abort(); } catch (e) {}
    }
    const requestController = typeof AbortController !== 'undefined' ? new AbortController() : null;
    activeFetchController = requestController;
    const signal = requestController ? requestController.signal : null;

    if (mainLoader) mainLoader.style.display = 'flex';
    if (stationsGrid) stationsGrid.innerHTML = '';

    let queryPath = `/stations/search?limit=${DEFAULT_LIMIT}&order=clickcount&reverse=true&hidebroken=true`;
    if (country) queryPath += `&country=${encodeURIComponent(country)}`;
    if (tag) queryPath += `&tag=${encodeURIComponent(tag)}`;
    if (query) queryPath += `&name=${encodeURIComponent(query)}`;
    const indiaFallbackPath = '/stations/search?country=India&limit=60&order=clickcount&reverse=true&hidebroken=true';

    try {
        const fetchedStations = await resolveStationsForQuery(queryPath, indiaFallbackPath, query, country, tag, signal);
        if (fetchId !== latestFetchRequestId || fetchedStations === null) return;

        // Enforce STRICT Active Station Filtering (lastcheckok === 1), Unique Channel Verification, and Block List
        rawFetchedStations = Array.isArray(fetchedStations) ? [...fetchedStations] : [];
        enrichStationsWithOriginalLogos(rawFetchedStations);
        currentStations = filterStationsList(rawFetchedStations, country, tag);
        renderStations();
        if (resultsCount) resultsCount.textContent = `${currentStations.length} stations found`;

        const shouldAutoStart = autoPlay || pendingStartFromIntroSplash;
        pendingStartFromIntroSplash = false;
        if (currentStations.length > 0) {
            if (shouldAutoStart) {
                playStation(0, 'search');
            } else {
                currentStationIndex = 0;
                updatePlayerUI(currentStations[0]);
                if (playerStatus) playerStatus.textContent = 'Ready';
            }
        }
    } catch (error) {
        if (fetchId !== latestFetchRequestId) return;
        pendingStartFromIntroSplash = false;
        console.error('Fetch error:', error);
        rawFetchedStations = [];
        currentStations = [];
        if (resultsCount) resultsCount.textContent = '0 stations found';
        if (stationsGrid) {
            stationsGrid.innerHTML = '<div class="empty-state"><p>Unable to connect to radio server.</p><button type="button" class="primary-btn" onclick="fetchStations(lastQuery, lastCountry, lastTag)">Retry</button></div>';
        }
    } finally {
        if (fetchId === latestFetchRequestId) {
            activeFetchController = null;
            if (mainLoader) mainLoader.style.display = 'none';
        }
    }
}

// Active Station Tracking & List Selection Highlighting
function getActiveStation() {
    const list = currentSource === 'search' ? currentStations : currentPlaylist;
    return list[currentStationIndex] || null;
}

function isStationActive(station, index, source) {
    const activeStation = getActiveStation();
    if (!activeStation || !station) return false;

    if (source === currentSource && index === currentStationIndex) return true;
    if (station.stationuuid && activeStation.stationuuid && station.stationuuid === activeStation.stationuuid) return true;
    if (station.url_resolved && activeStation.url_resolved && station.url_resolved === activeStation.url_resolved) return true;
    if (station.name && activeStation.name && station.name.toUpperCase() === activeStation.name.toUpperCase()) return true;
    return false;
}

function highlightActiveStation() {
    const activeStation = getActiveStation();
    const items = document.querySelectorAll('.station-item');
    items.forEach(item => {
        const itemSource = item.getAttribute('data-source');
        const itemIndex = parseInt(item.getAttribute('data-index'), 10);
        const itemUuid = item.getAttribute('data-uuid');
        const itemUrl = item.getAttribute('data-url');
        const itemName = item.getAttribute('data-name');

        let isActive = false;
        if (activeStation) {
            if (itemSource === currentSource && itemIndex === currentStationIndex) {
                isActive = true;
            } else if (itemUuid && activeStation.stationuuid && itemUuid === activeStation.stationuuid) {
                isActive = true;
            } else if (itemUrl && activeStation.url_resolved && itemUrl === activeStation.url_resolved) {
                isActive = true;
            } else if (itemName && activeStation.name && itemName.toUpperCase() === activeStation.name.toUpperCase()) {
                isActive = true;
            }
        }
        item.classList.toggle('active', isActive);
    });
}

function renderBlockCheckboxHTML(stationName) {
    if (!isBlockRadioModeActive) return '';
    const safeUpperName = escapeHtml((stationName || 'Station').toUpperCase());
    return `
        <label class="station-block-checkbox-wrap" draggable="false" onmousedown="event.stopPropagation();" onclick="event.stopPropagation();" title="Click to block ${safeUpperName}">
            <input type="checkbox" class="station-block-checkbox" onchange="handleStationBlockCheckbox(event, this.closest('.station-item').dataset.name)" aria-label="Block ${safeUpperName}" />
        </label>
    `;
}

// Render Stations Grid
function renderStations() {
    if (!stationsGrid) return;
    if (currentStations.length === 0) {
        stationsGrid.innerHTML = '<div class="empty-state"><i data-lucide="radio"></i><p>No stations found for this selection.</p></div>';
        updateQueueInfo();
        if (window.lucide) lucide.createIcons();
        scheduleMobilePortraitDockSync();
        return;
    }

    stationsGrid.innerHTML = currentStations.map((station, index) => {
        const isFav = currentPlaylist.some(s => isSameStation(s, station));
        const rawName = station.name || 'Unknown Station';
        const nameUpperEscaped = escapeHtml(rawName.toUpperCase());
        const safeNameAttr = escapeHtml(rawName);
        const safeUuid = escapeHtml(station.stationuuid || '');
        const safeStreamUrl = escapeHtml(sanitizeUrl(station.url_resolved || station.url || ''));
        const safeCountry = escapeHtml(station.country || 'Global');
        const safeTag = escapeHtml(getCleanStationTags(station, 1, 'FM'));
        const isActive = isStationActive(station, index, 'search');
        return `
            <div class="station-item ${isActive ? 'active' : ''} ${isBlockRadioModeActive ? 'block-mode-active' : ''}" data-source="search" data-index="${index}" data-uuid="${safeUuid}" data-url="${safeStreamUrl}" data-name="${safeNameAttr}" onclick="playStation(${index}, 'search', this)">
                ${renderBlockCheckboxHTML(rawName)}
                ${renderStationLogoHTML(station)}
                <div class="item-info">
                    <h4>${nameUpperEscaped}</h4>
                    <p>${safeCountry} • ${safeTag}</p>
                </div>
                <div class="item-actions">
                    <button class="icon-btn" onclick="event.stopPropagation(); togglePlaylistById(this.closest('.station-item').dataset.uuid)" title="${isFav ? 'Remove Favorite' : 'Add Favorite'}">
                        <i data-lucide="${isFav ? 'heart' : 'plus-circle'}" style="${isFav ? 'color: var(--accent-color)' : ''}"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
    updateQueueInfo();
    highlightActiveStation();
    if (window.lucide) lucide.createIcons();
    scheduleMobilePortraitDockSync();
}

// Playlist Reorder Drag & Drop Engine
let draggedPlaylistIndex = null;

function reorderPlaylist(fromIndex, toIndex) {
    if (!isPlaylistDeleteAllowed) return;
    if (fromIndex === toIndex || fromIndex < 0 || fromIndex >= currentPlaylist.length || toIndex < 0 || toIndex >= currentPlaylist.length) {
        return;
    }

    // Keep track of active station UUID if currently playing from playlist
    let activeUuid = null;
    if (currentSource === 'playlist' && currentPlaylist[currentStationIndex]) {
        activeUuid = currentPlaylist[currentStationIndex].stationuuid;
    }

    const movedItem = currentPlaylist.splice(fromIndex, 1)[0];
    currentPlaylist.splice(toIndex, 0, movedItem);

    localStorage.setItem('fm_playlist', JSON.stringify(currentPlaylist));

    if (currentSource === 'playlist' && activeUuid) {
        const newIndex = currentPlaylist.findIndex(s => s.stationuuid === activeUuid);
        if (newIndex > -1) {
            currentStationIndex = newIndex;
        }
    }

    renderPlaylist();
    updateQueueInfo();
}

function movePlaylistItem(index, direction) {
    if (!isPlaylistDeleteAllowed) return;
    let targetIndex = index + direction;
    while (targetIndex >= 0 && targetIndex < currentPlaylist.length && isNameBlocked(currentPlaylist[targetIndex]?.name)) {
        targetIndex += direction;
    }
    reorderPlaylist(index, targetIndex);
}

function handlePlaylistDragStart(e, index) {
    if (!isPlaylistDeleteAllowed || (e.target && e.target.closest('.station-block-checkbox-wrap'))) {
        e.preventDefault();
        return;
    }
    draggedPlaylistIndex = index;
    if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', index.toString());
    }
    e.currentTarget.classList.add('is-dragging');
}

function handlePlaylistDragOver(e, index) {
    if (!isPlaylistDeleteAllowed || draggedPlaylistIndex === null) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';

    const item = e.currentTarget;
    const rect = item.getBoundingClientRect();
    const midY = rect.top + rect.height / 2;

    item.classList.remove('drag-over-top', 'drag-over-bottom');
    if (e.clientY < midY) {
        item.classList.add('drag-over-top');
    } else {
        item.classList.add('drag-over-bottom');
    }
}

function handlePlaylistDragLeave(e) {
    e.currentTarget.classList.remove('drag-over-top', 'drag-over-bottom');
}

function handlePlaylistDrop(e, targetIndex) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove('drag-over-top', 'drag-over-bottom');

    if (draggedPlaylistIndex !== null && draggedPlaylistIndex !== targetIndex) {
        reorderPlaylist(draggedPlaylistIndex, targetIndex);
    }
    draggedPlaylistIndex = null;
}

function handlePlaylistDragEnd(e) {
    draggedPlaylistIndex = null;
    document.querySelectorAll('.station-item').forEach(el => {
        el.classList.remove('is-dragging', 'drag-over-top', 'drag-over-bottom');
    });
}

function renderPlaylist() {
    const visibleItems = currentPlaylist
        .map((station, origIndex) => ({ station, origIndex }))
        .filter(({ station }) => !isNameBlocked(station.name));
    const isFavEmpty = visibleItems.length === 0;
    const playlistHTML = isFavEmpty
        ? `<div class="empty-state"><i data-lucide="list-music"></i><p>No favorite stations saved</p></div>`
        : visibleItems.map(({ station, origIndex }, visibleIdx) => {
            const rawName = station.name || 'Custom Station';
            const nameUpperEscaped = escapeHtml(rawName.toUpperCase());
            const safeNameAttr = escapeHtml(rawName);
            const safeUuid = escapeHtml(station.stationuuid || '');
            const safeStreamUrl = escapeHtml(sanitizeUrl(station.url_resolved || station.url || ''));
            const safeCountry = escapeHtml(station.country || 'Custom Station');
            const isActive = isStationActive(station, origIndex, 'playlist');
            return `
            <div class="station-item ${isActive ? 'active' : ''} ${isPlaylistDeleteAllowed ? 'reorderable' : ''} ${isBlockRadioModeActive ? 'block-mode-active' : ''}"
                draggable="${isPlaylistDeleteAllowed ? 'true' : 'false'}"
                data-source="playlist"
                data-index="${origIndex}"
                data-uuid="${safeUuid}"
                data-url="${safeStreamUrl}"
                data-name="${safeNameAttr}"
                ${isPlaylistDeleteAllowed ? `
                ondragstart="handlePlaylistDragStart(event, ${origIndex})"
                ondragover="handlePlaylistDragOver(event, ${origIndex})"
                ondragleave="handlePlaylistDragLeave(event)"
                ondrop="handlePlaylistDrop(event, ${origIndex})"
                ondragend="handlePlaylistDragEnd(event)"
                ` : ''}
                onclick="playStation(${origIndex}, 'playlist', this)">
                
                ${renderBlockCheckboxHTML(rawName)}
                
                ${isPlaylistDeleteAllowed ? `
                <i data-lucide="grip-vertical" class="drag-handle" title="Drag to move station up/down"></i>
                ` : ''}

                ${renderStationLogoHTML(station)}
                <div class="item-info">
                    <h4>${nameUpperEscaped}</h4>
                    <p>${safeCountry}</p>
                </div>
                <div class="item-actions">
                    ${isPlaylistDeleteAllowed ? `
                    <button class="icon-btn reorder-btn" ${visibleIdx === 0 ? 'disabled' : ''} onclick="event.stopPropagation(); movePlaylistItem(${origIndex}, -1)" title="Move Up">
                        <i data-lucide="chevron-up"></i>
                    </button>
                    <button class="icon-btn reorder-btn" ${visibleIdx === visibleItems.length - 1 ? 'disabled' : ''} onclick="event.stopPropagation(); movePlaylistItem(${origIndex}, 1)" title="Move Down">
                        <i data-lucide="chevron-down"></i>
                    </button>
                    <button class="icon-btn" onclick="event.stopPropagation(); removeFromPlaylist(${origIndex})" title="Delete Station">
                        <i data-lucide="trash-2" style="color: var(--accent-color)"></i>
                    </button>
                    ` : `
                    <button class="icon-btn" style="opacity: 0.4; cursor: not-allowed;" onclick="event.stopPropagation();" title="Editing Locked in Deck Settings">
                        <i data-lucide="lock" style="color: var(--text-muted)"></i>
                    </button>
                    `}
                </div>
            </div>
        `;
        }).join('');

    if (quickPlaylistList) {
        quickPlaylistList.innerHTML = playlistHTML;
    }
    if (fullPlaylistList) {
        fullPlaylistList.innerHTML = playlistHTML;
    }
    if (playlistCountBadge) playlistCountBadge.textContent = visibleItems.length;
    if (quickFavCount) quickFavCount.textContent = `${visibleItems.length} items`;

    updateQueueInfo();
    highlightActiveStation();
    if (window.lucide) lucide.createIcons();
    scheduleMobilePortraitDockSync();
}

function switchView(target) {
    mainTabs.forEach(tab => {
        tab.classList.toggle('active', tab.dataset.tab === target);
    });
    Object.keys(views).forEach(key => {
        if (views[key]) {
            if (key === target) {
                views[key].style.display = 'block';
                views[key].classList.add('active-view');
            } else {
                views[key].style.display = 'none';
                views[key].classList.remove('active-view');
            }
        }
    });
    if (target === 'playlist') {
        renderPlaylist();
    }
    highlightActiveStation();
    if (window.lucide) {
        lucide.createIcons();
    }
    if (isLandscapeDeckMode() || document.body.classList.contains('mobile-landscape')) {
        setTimeout(() => scrollStationInLandscape('down'), 80);
    }
    updateMobilePortraitDockedHero();
    scheduleStationNameMarqueeCheck();
}

function getStationStreamCandidates(station) {
    if (!station) return [];
    const raw = [
        station.url_resolved || station.url,
        ...(Array.isArray(station.fallbackUrls) ? station.fallbackUrls : [])
    ];
    const seen = new Set();
    const candidates = [];
    raw.forEach(item => {
        const trimmed = typeof item === 'string' ? item.trim() : '';
        if (trimmed && !seen.has(trimmed)) {
            seen.add(trimmed);
            candidates.push(trimmed);
        }
    });
    return candidates;
}

function resetMediaElementForErrorState(statusText) {
    clearRadioPlaybackDesiredState();
    stopSmartAutoScanUI();
    if (playCheckTimeout) {
        clearTimeout(playCheckTimeout);
        playCheckTimeout = null;
    }
    activeStreamFallbackHandler = null;
    if (hlsInstance) {
        hlsInstance.destroy();
        hlsInstance = null;
    }
    if (audioPlayer) {
        if (!audioPlayer.paused) {
            suppressPauseStatus = true;
            setTimeout(() => { suppressPauseStatus = false; }, 120);
            audioPlayer.pause();
        }
        audioPlayer.removeAttribute('src');
        audioPlayer.load();
    }
    if (nowPlayingCard) nowPlayingCard.classList.remove('playing');
    if (playPauseBtn) {
        playPauseBtn.innerHTML = '<i data-lucide="play" id="play-icon"></i>';
        if (window.lucide) lucide.createIcons();
    }
    if (playerStatus && statusText) playerStatus.textContent = statusText;
    releaseWakeLock();
}

// Playback Engine - Instant Super Fast Radio Playback
function playStation(index, source = 'search', element = null, options = {}) {
    ensureAudioContextResumed();
    const list = source === 'search' ? currentStations : currentPlaylist;
    const station = list[index];
    if (!station) return;

    currentSource = source;
    const shouldMarkDesiredOn = Boolean(userHasInteracted || (options && options.isResumeRefresh));
    if (shouldMarkDesiredOn) {
        isRadioDesiredOn = true;
    }
    isPausedByExternalMedia = false;
    externalPauseTimestamp = 0;
    isExplicitMediaSessionPause = false;
    isSwitchingStation = true;
    if (resumeInterruptionDebounceTimer) {
        clearTimeout(resumeInterruptionDebounceTimer);
        resumeInterruptionDebounceTimer = null;
    }

    currentStationIndex = index;
    updatePlayerUI(station);

    const streamCandidates = getStationStreamCandidates(station);
    if (streamCandidates.length === 0) return;

    const attemptToken = ++activePlaybackToken;
    const autoAdvanceOnFail = Boolean(options && options.autoAdvanceOnFail);
    let candidateIndex = 0;
    let lastFailureReason = '';

    function cleanupActiveAttemptMedia() {
        if (playCheckTimeout) {
            clearTimeout(playCheckTimeout);
            playCheckTimeout = null;
        }
        activeStreamFallbackHandler = null;
        if (hlsInstance) {
            hlsInstance.destroy();
            hlsInstance = null;
        }
    }

    function handleAllCandidatesFailed(reason) {
        if (attemptToken !== activePlaybackToken) return;
        cleanupActiveAttemptMedia();

        consecutiveErrors++;
        if (consecutiveErrors < 8) {
            if (playerStatus) {
                playerStatus.textContent = reason === 'timeout'
                    ? 'Stream Timeout - Playing Next...'
                    : 'Stream Offline - Playing Next...';
            }
            setTimeout(() => {
                if (attemptToken === activePlaybackToken) {
                    stepStation(1, true);
                }
            }, 250);
        } else {
            consecutiveErrors = 0;
            resetMediaElementForErrorState('Playback Error');
        }
    }

    function tryNextCandidate(reason) {
        if (attemptToken !== activePlaybackToken) return false;
        if (reason) lastFailureReason = reason;
        candidateIndex++;
        if (candidateIndex < streamCandidates.length) {
            if (playerStatus) playerStatus.textContent = 'Trying Backup Stream...';
            loadCandidate(candidateIndex);
            return true;
        }
        handleAllCandidatesFailed(lastFailureReason || 'error');
        return true;
    }

    function loadCandidate(idx) {
        if (attemptToken !== activePlaybackToken) return;
        cleanupActiveAttemptMedia();

        const streamUrl = streamCandidates[idx];
        const isHlsStream = streamUrl.includes('.m3u8');
        const timeoutMs = isHlsStream ? 8000 : 5500;

        playCheckTimeout = setTimeout(() => {
            if (attemptToken !== activePlaybackToken) return;
            if (audioPlayer.paused || audioPlayer.currentTime === 0 || audioPlayer.readyState < 2) {
                console.warn(`Station stream timed out (${streamUrl}). Checking backup/next...`);
                tryNextCandidate('timeout');
            }
        }, timeoutMs);

        activeStreamFallbackHandler = (errReason) => tryNextCandidate(errReason);

        // Instant status and visual feedback
        if (playerStatus) {
            playerStatus.textContent = idx === 0 ? 'Connecting...' : `Connecting Backup (${idx + 1}/${streamCandidates.length})...`;
        }
        if (nowPlayingCard) nowPlayingCard.classList.add('playing');
        if (playPauseBtn) {
            playPauseBtn.innerHTML = '<i data-lucide="pause" id="play-icon"></i>';
            if (window.lucide) lucide.createIcons();
        }

        // Configure fast audio player attributes
        audioPlayer.preload = 'auto';
        audioPlayer.autoplay = true;

        // Fast HLS Stream (.m3u8) Playback Optimization
        if (isHlsStream && typeof Hls !== 'undefined' && Hls.isSupported()) {
            hlsInstance = new Hls({
                enableWorker: true,
                lowLatencyMode: false,
                backBufferLength: 15,
                maxBufferLength: 16,
                maxMaxBufferLength: 32,
                liveSyncDurationCount: 3,
                liveMaxLatencyDurationCount: 8,
                startFragPrefetch: true
            });
            let networkRetries = 0;
            let mediaRetries = 0;
            let handledFatal = false;

            hlsInstance.loadSource(streamUrl);
            hlsInstance.attachMedia(audioPlayer);
            hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => {
                if (attemptToken !== activePlaybackToken) return;
                audioPlayer.play().catch(e => {
                    if (attemptToken !== activePlaybackToken) return;
                    console.warn('Autoplay error:', e);
                    if (e && e.name === 'NotAllowedError') {
                        handleStreamPlayNotAllowed(options);
                    }
                });
            });
            hlsInstance.on(Hls.Events.ERROR, (event, data) => {
                if (attemptToken !== activePlaybackToken || handledFatal) return;
                if (!data || !data.fatal) return;
                if (isPausedByExternalMedia) return;

                switch (data.type) {
                    case Hls.ErrorTypes.NETWORK_ERROR: {
                        const statusCode = data.response ? Number(data.response.code) : 0;
                        const isHardHttpOrCors = statusCode === 0 || statusCode === 403 || statusCode === 404 || statusCode === 410;
                        if (isHardHttpOrCors || networkRetries >= 1) {
                            handledFatal = true;
                            const failReason = statusCode === 0 ? 'cors_or_network' : `http_${statusCode}`;
                            tryNextCandidate(failReason);
                        } else {
                            networkRetries++;
                            hlsInstance.startLoad();
                        }
                        break;
                    }
                    case Hls.ErrorTypes.MEDIA_ERROR:
                        if (mediaRetries < 2) {
                            mediaRetries++;
                            hlsInstance.recoverMediaError();
                        } else {
                            handledFatal = true;
                            tryNextCandidate('media_error');
                        }
                        break;
                    default:
                        handledFatal = true;
                        tryNextCandidate('hls_fatal');
                        break;
                }
            });
        } else {
            audioPlayer.src = streamUrl;
            audioPlayer.play().catch(e => {
                if (attemptToken !== activePlaybackToken) return;
                console.warn('Autoplay blocked:', e);
                if (e && e.name === 'NotAllowedError') {
                    handleStreamPlayNotAllowed(options);
                } else if (e && e.name !== 'AbortError') {
                    if (playerStatus) playerStatus.textContent = 'Click Play to Listen';
                }
            });
        }
    }

    loadCandidate(0);
    highlightActiveStation();
}


function findAdjacentStationIndex(list, baseIndex, direction, skipBlocked = false) {
    if (!list || list.length === 0) return -1;
    let idx = (baseIndex + direction + list.length) % list.length;
    if (!skipBlocked) return idx;
    let attempts = 0;
    while (attempts < list.length && isNameBlocked(list[idx]?.name)) {
        idx = (idx + direction + list.length) % list.length;
        attempts++;
    }
    return attempts < list.length ? idx : -1;
}

function updateQueueInfo() {
    const queuePrevItem = document.getElementById('queue-prev-item');
    const queueNextItem = document.getElementById('queue-next-item');
    const queuePrevName = document.getElementById('queue-prev-name');
    const queueNextName = document.getElementById('queue-next-name');

    const list = currentSource === 'search' ? currentStations : currentPlaylist;
    if (!list || list.length === 0) {
        if (queuePrevName) queuePrevName.textContent = '--';
        if (queueNextName) queueNextName.textContent = '--';
        return;
    }

    const idx = (currentStationIndex >= 0 && currentStationIndex < list.length) ? currentStationIndex : 0;
    const skipBlocked = currentSource === 'playlist';
    const prevIndex = findAdjacentStationIndex(list, idx, -1, skipBlocked);
    const nextIndex = findAdjacentStationIndex(list, idx, 1, skipBlocked);

    const prevStation = prevIndex >= 0 ? list[prevIndex] : null;
    const nextStation = nextIndex >= 0 ? list[nextIndex] : null;

    if (queuePrevName) queuePrevName.textContent = prevStation ? prevStation.name.toUpperCase() : '--';
    if (queueNextName) queueNextName.textContent = nextStation ? nextStation.name.toUpperCase() : '--';

    // Reset rotation state: start with NEXT showing first
    showingNextInQueue = true;
    if (queueNextItem && queuePrevItem) {
        queueNextItem.style.display = 'inline-flex';
        queuePrevItem.style.display = 'none';
    }

    // Set 3-second alternating toggle interval
    if (queueTickerInterval) clearInterval(queueTickerInterval);
    queueTickerInterval = setInterval(() => {
        if (document.hidden) return;
        showingNextInQueue = !showingNextInQueue;
        if (queueNextItem && queuePrevItem) {
            if (showingNextInQueue) {
                queueNextItem.style.display = 'inline-flex';
                queuePrevItem.style.display = 'none';
            } else {
                queueNextItem.style.display = 'none';
                queuePrevItem.style.display = 'inline-flex';
            }
        }
    }, 3000);
}

function updateLucideIconElement(iconId, iconName, fallbackContainer = null) {
    let target = document.getElementById(iconId);
    if (!target && fallbackContainer) {
        target = fallbackContainer.querySelector('[data-lucide], svg');
    }
    if (!target) return;
    if (target.tagName && target.tagName.toLowerCase() === 'svg' && target.getAttribute('data-lucide') === iconName) {
        return;
    }
    const replacement = document.createElement('i');
    replacement.setAttribute('data-lucide', iconName);
    if (iconId) replacement.id = iconId;
    target.replaceWith(replacement);
    if (window.lucide) lucide.createIcons();
}

function syncHeroFavButton(station) {
    const isFav = Boolean(station && currentPlaylist.some(s => isSameStation(s, station)));
    updateLucideIconElement('fav-heart-icon', isFav ? 'heart' : 'heart-off', addToPlaylistBtn);
    if (addToPlaylistBtn) {
        addToPlaylistBtn.style.color = isFav ? 'var(--accent-color)' : '#fff';
    }
}

function getCleanStationTags(station, maxCount = 2, fallback = 'FM Radio') {
    if (!station || !station.tags) return fallback;
    const normStationName = normalizeStationNameForDedup(station.name || '');
    const seen = new Set();
    const cleaned = [];
    for (const rawTag of String(station.tags).split(',')) {
        const trimmed = rawTag.trim();
        if (!trimmed) continue;
        const normTag = normalizeStationNameForDedup(trimmed);
        if (!normTag) continue;
        if (normStationName && (normTag === normStationName || (normStationName.length > 4 && normTag.includes(normStationName)))) {
            continue;
        }
        if (seen.has(normTag)) continue;
        seen.add(normTag);
        cleaned.push(trimmed);
        if (cleaned.length >= maxCount) break;
    }
    return cleaned.length > 0 ? cleaned.join(', ') : fallback;
}

function updatePlayerUI(station) {
    const name = (station.name || 'Unknown Station').toUpperCase();
    const country = station.country || 'Global';
    const tags = getCleanStationTags(station, 2, 'FM Radio');

    if (currentStationName) setStationNameDisplay(name);
    if (currentStationMeta) currentStationMeta.textContent = `${country} • ${tags}`;
    if (currentStationImg) {
        applyOriginalStationLogo(currentStationImg, station);
    }

    syncHeroFavButton(station);
    updateQueueInfo();
    highlightActiveStation();
    updateMediaSessionMetadata(station);
    if (window.lucide) lucide.createIcons();
    updateMobilePortraitDockedHero();
}

function stopRadioStream() {
    clearRadioPlaybackDesiredState();
    stopSmartAutoScanUI();
    activePlaybackToken++;
    activeStreamFallbackHandler = null;
    if (playCheckTimeout) {
        clearTimeout(playCheckTimeout);
        playCheckTimeout = null;
    }
    if (hlsInstance) {
        hlsInstance.destroy();
        hlsInstance = null;
    }
    if (!audioPlayer.paused) {
        suppressPauseStatus = true;
        setTimeout(() => { suppressPauseStatus = false; }, 120);
        audioPlayer.pause();
    }
    audioPlayer.removeAttribute('src');
    audioPlayer.load();

    if (nowPlayingCard) nowPlayingCard.classList.remove('playing');
    if (playPauseBtn) {
        playPauseBtn.innerHTML = '<i data-lucide="play" id="play-icon"></i>';
        if (window.lucide) lucide.createIcons();
    }
    if (playerStatus) playerStatus.textContent = 'Stopped';
    releaseWakeLock();
}

function togglePlay() {
    ensureAudioContextResumed();
    const isCurrentlyActive = (!audioPlayer.paused && Boolean(audioPlayer.currentSrc || audioPlayer.src))
        || ((isSwitchingStation || playCheckTimeout !== null || hlsInstance !== null) && !isPausedByExternalMedia);

    if (isCurrentlyActive) {
        stopRadioStream();
    } else {
        const list = currentSource === 'search' ? currentStations : currentPlaylist;
        if (list.length > 0) {
            let targetIndex = (currentStationIndex >= 0 && currentStationIndex < list.length) ? currentStationIndex : 0;
            if (currentSource === 'playlist') {
                targetIndex = list.findIndex((s, i) => i >= targetIndex && !isNameBlocked(s?.name));
                if (targetIndex === -1) {
                    targetIndex = list.findIndex(s => !isNameBlocked(s?.name));
                }
                if (targetIndex === -1) return;
            }
            playStation(targetIndex, currentSource);
        }
    }
}

function stepStation(direction, autoAdvance = true) {
    const list = currentSource === 'search' ? currentStations : currentPlaylist;
    if (!list || list.length === 0) return;
    const baseIndex = (currentStationIndex >= 0 && currentStationIndex < list.length)
        ? currentStationIndex
        : (direction > 0 ? -1 : 0);
    const nextIdx = findAdjacentStationIndex(list, baseIndex, direction, currentSource === 'playlist');
    if (nextIdx === -1) return;
    currentStationIndex = nextIdx;
    playStation(currentStationIndex, currentSource, null, { autoAdvanceOnFail: autoAdvance });
    scrollStationInLandscape(direction > 0 ? 'down' : 'up');
}

function playNext() {
    stepStation(1);
}

function playPrevious() {
    stepStation(-1);
}

// Volume Controls
function updateVolume(value, showHUD = false) {
    currentVolumeLevel = Math.min(100, Math.max(0, parseInt(value) || 0));
    if (currentVolumeLevel > 0) {
        lastVolume = currentVolumeLevel;
    }
    applyAudioFXSettings();
    if (heroVolText) {
        heroVolText.textContent = `${currentVolumeLevel}`;
    }
    syncVolumeMuteUIState(currentVolumeLevel);

    if (showHUD && typeof showHeroVolumeHUD === 'function') {
        showHeroVolumeHUD(currentVolumeLevel);
    } else if (heroVolOverlay && currentVolumeLevel > 0) {
        heroVolOverlay.classList.remove('visible', 'hud-active');
    }
}

function syncPlaylistActiveIndexAfterRemoval(removedIndex) {
    if (currentSource !== 'playlist') return;
    if (currentPlaylist.length === 0) {
        currentStationIndex = -1;
    } else if (removedIndex < currentStationIndex) {
        currentStationIndex--;
    } else if (removedIndex === currentStationIndex) {
        currentStationIndex = Math.min(currentStationIndex, currentPlaylist.length - 1);
    }
}

// Playlist Functions
function togglePlaylistStation(station) {
    const index = currentPlaylist.findIndex(s => isSameStation(s, station));
    if (index > -1) {
        currentPlaylist.splice(index, 1);
        syncPlaylistActiveIndexAfterRemoval(index);
    } else {
        currentPlaylist.push(station);
    }
    localStorage.setItem('fm_playlist', JSON.stringify(currentPlaylist));
    renderPlaylist();
    renderStations();
    const activeStation = getActiveStation();
    syncHeroFavButton(activeStation || station);
    updateQueueInfo();
}

function togglePlaylistById(uuid) {
    const station = currentStations.find(s => s.stationuuid === uuid);
    if (station) togglePlaylistStation(station);
}

let isPlaylistDeleteAllowed = localStorage.getItem('fm_allow_playlist_delete') !== 'false';

function updatePlaylistDeleteUI() {
    if (playlistDeleteLabel) {
        playlistDeleteLabel.textContent = isPlaylistDeleteAllowed ? 'ON' : 'OFF';
    }
    updateLucideIconElement('playlist-delete-icon', isPlaylistDeleteAllowed ? 'trash-2' : 'lock', playlistDeleteToggle);
}

function togglePlaylistDeleteMode() {
    isPlaylistDeleteAllowed = !isPlaylistDeleteAllowed;
    localStorage.setItem('fm_allow_playlist_delete', isPlaylistDeleteAllowed);
    updatePlaylistDeleteUI();
    renderPlaylist();
}

function removeFromPlaylist(index) {
    if (!isPlaylistDeleteAllowed) return;
    if (index < 0 || index >= currentPlaylist.length) return;
    currentPlaylist.splice(index, 1);
    syncPlaylistActiveIndexAfterRemoval(index);
    localStorage.setItem('fm_playlist', JSON.stringify(currentPlaylist));
    renderPlaylist();
    renderStations();
    syncHeroFavButton(getActiveStation());
    updateQueueInfo();
}

function updateActiveCat(label) {
    const regionalNames = ['AIR', 'TAMIL', 'TELUGU', 'REGIONAL', 'OTHER LANGUAGES', 'OTHER'];
    const norm = (label || '').trim().toUpperCase();
    const isRegional = regionalNames.some(rn => norm === rn || norm === `REGIONAL: ${rn}`);

    if (isRegional) {
        catButtons.forEach(btn => {
            if (btn.id !== 'regional-dropdown-btn') btn.classList.remove('active');
        });
        const toggleBtn = document.getElementById('regional-dropdown-btn');
        const labelEl = document.getElementById('regional-dropdown-label');
        if (toggleBtn) toggleBtn.classList.add('active');
        if (labelEl) labelEl.textContent = norm.startsWith('REGIONAL:') ? norm : `REGIONAL: ${norm}`;
    } else {
        const toggleBtn = document.getElementById('regional-dropdown-btn');
        const labelEl = document.getElementById('regional-dropdown-label');
        if (toggleBtn) toggleBtn.classList.remove('active');
        if (labelEl) labelEl.textContent = 'REGIONAL LANGUAGES';
        catButtons.forEach(btn => {
            if (btn.id !== 'regional-dropdown-btn') {
                btn.classList.toggle('active', btn.textContent.trim().toUpperCase() === norm);
            }
        });
    }
}

function setupRegionalCategoryDropdown() {
    const dropdownWrap = document.getElementById('regional-cat-dropdown');
    const toggleBtn = document.getElementById('regional-dropdown-btn');
    const menu = document.getElementById('regional-dropdown-menu');
    const labelEl = document.getElementById('regional-dropdown-label');
    const items = document.querySelectorAll('.cat-dropdown-item');

    if (!toggleBtn || !menu) return;

    function openMenu() {
        if (menu.parentElement !== document.body) {
            document.body.appendChild(menu);
        }
        const rect = toggleBtn.getBoundingClientRect();
        menu.style.display = 'flex';
        menu.style.position = 'fixed';
        menu.style.top = `${rect.bottom + 6}px`;
        const left = Math.max(10, Math.min(window.innerWidth - 220, rect.left));
        menu.style.left = `${left}px`;
        toggleBtn.setAttribute('aria-expanded', 'true');
        if (window.lucide) lucide.createIcons();
    }

    function closeMenu() {
        menu.style.display = 'none';
        toggleBtn.setAttribute('aria-expanded', 'false');
    }

    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isCategoryDragging) return;
        const isOpen = menu.style.display !== 'none';
        if (isOpen) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    items.forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            const tag = item.dataset.tag;
            const itemLabel = item.dataset.label || item.textContent.trim();
            const country = currentMode === 'India' ? 'India' : '';

            // Deactivate all standard category buttons
            catButtons.forEach(b => {
                if (b.id !== 'regional-dropdown-btn') b.classList.remove('active');
            });

            // Mark regional toggle as active with selected label
            toggleBtn.classList.add('active');
            if (labelEl) labelEl.textContent = `REGIONAL: ${itemLabel}`;

            // Mark this item as active in dropdown
            items.forEach(it => it.classList.toggle('active', it === item));

            closeMenu();
            fetchStations('', country, tag, true);
            switchView('discovery');
        });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (dropdownWrap && !dropdownWrap.contains(e.target) && menu && !menu.contains(e.target)) {
            closeMenu();
        }
    });

    // Close on window scroll or resize
    window.addEventListener('resize', closeMenu);
    if (categoriesBar) {
        categoriesBar.addEventListener('scroll', closeMenu);
    }
}

function resetRegionalDropdownUI() {
    const toggleBtn = document.getElementById('regional-dropdown-btn');
    const labelEl = document.getElementById('regional-dropdown-label');
    const menu = document.getElementById('regional-dropdown-menu');
    const items = document.querySelectorAll('.cat-dropdown-item');

    if (toggleBtn) {
        toggleBtn.classList.remove('active');
        toggleBtn.setAttribute('aria-expanded', 'false');
    }
    if (labelEl) labelEl.textContent = 'REGIONAL LANGUAGES';
    if (menu) menu.style.display = 'none';
    if (items) items.forEach(it => it.classList.remove('active'));
}

// Theme
function toggleTheme() {
    const current = document.body.getAttribute('data-theme');
    const newTheme = current === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
}

function setTheme(theme) {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('fm_theme', theme);

    const themeIconName = theme === 'light' ? 'sun' : 'moon';
    updateLucideIconElement('theme-icon', themeIconName, themeToggle);
    const headerThemeBtn = document.getElementById('header-theme-btn');
    updateLucideIconElement('header-theme-icon', themeIconName, headerThemeBtn);
    if (headerThemeBtn) {
        headerThemeBtn.setAttribute('title', theme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme');
    }
    if (themeLabel) {
        themeLabel.textContent = theme === 'light' ? 'Light' : 'Dark';
    }
}

function loadTheme() {
    setTheme(localStorage.getItem('fm_theme') || 'light');
}

// Application Font Size Control (Normal / Min / Min- / Minext)
// Each level decreases the application font by 15%
const FONT_SCALES = {
    'normal': { scale: '100%', label: 'Normal (100%)' },
    'min': { scale: '85%', label: 'Min (-15%)' },
    'min-': { scale: '70%', label: 'Min- (-30%)' },
    'minext': { scale: '55%', label: 'Minext (-45%)' }
};

function normalizeFontSize(val) {
    if (!val) return 'normal';
    const clean = String(val).trim().toLowerCase();
    if (clean === 'normal') return 'normal';
    if (clean === 'min') return 'min';
    if (clean === 'min-' || clean === 'min-minus' || clean === 'minminus') return 'min-';
    if (clean === 'minext' || clean === 'min-ext') return 'minext';
    return 'normal';
}

function getDefaultAppFontSize() {
    return isMobilePlaybackEnvironment() ? 'min' : 'normal';
}

function setAppFontSize(size, notify = false, persist = true) {
    const normalized = normalizeFontSize(size);
    const config = FONT_SCALES[normalized] || FONT_SCALES['normal'];

    document.documentElement.setAttribute('data-font-size', normalized);
    document.body.setAttribute('data-font-size', normalized);
    document.documentElement.style.fontSize = config.scale;

    if (persist) {
        localStorage.setItem('fm_font_size', normalized);
    }

    const selects = document.querySelectorAll('.font-size-select');
    selects.forEach(sel => {
        sel.value = normalized;
    });

    scheduleMobilePortraitDockSync();
    scheduleStationNameMarqueeCheck();
}

function loadFontSize() {
    const saved = localStorage.getItem('fm_font_size');
    if (saved) {
        setAppFontSize(saved, false, false);
    } else {
        setAppFontSize(getDefaultAppFontSize(), false, false);
    }
}

// FX Toggles with Sound Effect Boost Pipeline
function toggleHDEQ() {
    isHDEQEnabled = !isHDEQEnabled;
    eqHdBtn.classList.toggle('active', isHDEQEnabled);
    applyAudioFXSettings();
}

function toggleDJBoost() {
    isDJBoostEnabled = !isDJBoostEnabled;
    djBoostBtn.classList.toggle('active', isDJBoostEnabled);
    applyAudioFXSettings();
}

function toggle3DSurround() {
    is3DSurroundEnabled = !is3DSurroundEnabled;
    surround3dBtn.classList.toggle('active', is3DSurroundEnabled);
    applyAudioFXSettings();
}

function toggleVolBoost(e) {
    isVolBoostEnabled = e.target.checked;
    const volCheckContainer = e.target.closest('.vol-boost-check');
    if (volCheckContainer) {
        volCheckContainer.classList.toggle('active', isVolBoostEnabled);
    }
    applyAudioFXSettings();
}

function stopSmartAutoScanUI() {
    if (smartScanTimeout) {
        clearTimeout(smartScanTimeout);
        smartScanTimeout = null;
    }
    if (!isSmartScanning) return;
    isSmartScanning = false;
    if (smartAutoScanBtn) {
        smartAutoScanBtn.classList.remove('scanning');
        smartAutoScanBtn.innerHTML = '<i data-lucide="zap"></i><span>Auto Scan</span>';
        smartAutoScanBtn.style.background = '';
        smartAutoScanBtn.style.color = '';
        if (window.lucide) lucide.createIcons();
    }
}

function toggleSmartAutoScan() {
    if (!smartAutoScanBtn) return;
    if (isSmartScanning) {
        stopSmartAutoScanUI();
        return;
    }
    isSmartScanning = true;
    smartAutoScanBtn.classList.add('scanning');
    smartAutoScanBtn.innerHTML = '<i data-lucide="stop-circle"></i><span>Stop Scan</span>';
    smartAutoScanBtn.style.background = 'var(--accent-color)';
    smartAutoScanBtn.style.color = '#fff';
    if (window.lucide) lucide.createIcons();
    playSmartScanStation();
}

function setAutoScanDuration(seconds) {
    autoScanDuration = parseInt(seconds, 10) || 7;
    localStorage.setItem('fm_auto_scan_duration', autoScanDuration);

    const selectMenu = document.getElementById('auto-scan-speed-menu-select');
    if (selectMenu) selectMenu.value = autoScanDuration;

    if (isSmartScanning) {
        clearTimeout(smartScanTimeout);
        smartScanTimeout = setTimeout(() => playSmartScanStation(), autoScanDuration * 1000);
    }
}
window.setAutoScanDuration = setAutoScanDuration;

function playSmartScanStation() {
    if (!isSmartScanning || currentStations.length === 0) return;
    currentStationIndex = (currentStationIndex + 1) % currentStations.length;
    playStation(currentStationIndex, 'search');
    scrollStationInLandscape('down');
    const delayMs = (autoScanDuration || 7) * 1000;
    clearTimeout(smartScanTimeout);
    smartScanTimeout = setTimeout(() => playSmartScanStation(), delayMs);
}

// Sleep Timer Logic
function setSleepTimer(minutes) {
    if (sleepTimerId) clearTimeout(sleepTimerId);
    if (sleepTimerSelect) sleepTimerSelect.value = minutes;
    if (minutes === 0) {
        if (timerBadge) timerBadge.style.display = 'none';
        return;
    }
    if (timerBadge) {
        timerBadge.style.display = 'block';
        timerBadge.textContent = `${minutes}m`;
    }

    sleepTimerId = setTimeout(() => {
        stopRadioStream();
        if (timerBadge) timerBadge.style.display = 'none';
        if (sleepTimerSelect) sleepTimerSelect.value = 0;
    }, minutes * 60 * 1000);
}

// Wake Lock
async function requestWakeLock() {
    if (document.visibilityState && document.visibilityState !== 'visible') return;
    try {
        if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen');
    } catch (e) { console.log(e); }
}

function releaseWakeLock() {
    if (wakeLock) { wakeLock.release(); wakeLock = null; }
}

// Dynamic Station Audio Background Equalizer Light Glow Render Loop
// Toggle discovery grid & playlist sections
function toggleBothSections(btn) {
    const stations = document.getElementById('stations-grid');
    const playlist = document.getElementById('quick-playlist-list');
    if (!stations || !playlist) return;

    if (stations.style.display === 'none') {
        stations.style.display = stations.classList.contains('grid-layout') ? 'grid' : 'flex';
        playlist.style.display = 'flex';
        if (btn) btn.innerHTML = '<i data-lucide="chevron-down"></i>';
    } else {
        stations.style.display = 'none';
        playlist.style.display = 'none';
        if (btn) btn.innerHTML = '<i data-lucide="chevron-up"></i>';
    }

    if (window.lucide) {
        lucide.createIcons();
    }
}

// Start
init();

// ==========================================================================
// Block Radio Station Helper & Modal Functions
// ==========================================================================
function toggleBlockRadioMode() {
    isBlockRadioModeActive = !isBlockRadioModeActive;
    localStorage.setItem('fm_block_radio_mode', isBlockRadioModeActive ? 'true' : 'false');
    if (isBlockRadioModeActive && quickControlsMenu) {
        quickControlsMenu.style.display = 'none';
    }
    updateBlockRadioUI();
    renderStations();
    renderPlaylist();
}
window.toggleBlockRadioMode = toggleBlockRadioMode;

function updateBlockRadioUI() {
    const label = document.getElementById('block-radio-mode-label');
    const btn = document.getElementById('block-radio-setting-btn');
    if (label) label.textContent = isBlockRadioModeActive ? 'ON' : 'OFF';
    if (btn) btn.classList.toggle('active', isBlockRadioModeActive);
    if (quickControlsToggle) {
        quickControlsToggle.classList.toggle('block-mode-active', isBlockRadioModeActive);
    }

    ['discovery-block-banner', 'quick-playlist-block-banner', 'playlist-block-banner'].forEach(id => {
        const banner = document.getElementById(id);
        if (banner) {
            banner.style.display = isBlockRadioModeActive ? 'flex' : 'none';
        }
    });
    updateBlockedBadge();
    if (window.lucide) lucide.createIcons();
}

function handleStationBlockCheckbox(event, stationName) {
    event.stopPropagation();
    if (quickControlsMenu && quickControlsMenu.style.display !== 'none') {
        quickControlsMenu.style.display = 'none';
    }
    if (event.target.checked) {
        const added = addBlockedName(stationName);
        if (!added) {
            event.target.checked = false;
        }
    }
}
window.handleStationBlockCheckbox = handleStationBlockCheckbox;

function openBlockRadioModal() {
    if (quickControlsMenu) {
        quickControlsMenu.style.display = 'none';
    }
    const modal = document.getElementById('block-radio-modal');
    const input = document.getElementById('block-station-name-input');
    if (modal) {
        modal.classList.remove('hidden');
        renderBlockedNamesList();
        if (input) input.focus();
    }
}
window.openBlockRadioModal = openBlockRadioModal;

function saveBlockedNames() {
    localStorage.setItem('fm_blocked_station_names', JSON.stringify(blockedStationNames));
    updateBlockedBadge();
}

function updateBlockedBadge() {
    const count = blockedStationNames.length;
    const badge = document.getElementById('blocked-count-badge');
    const modalCount = document.getElementById('blocked-list-count');
    if (badge) {
        badge.textContent = count;
        badge.style.display = count > 0 ? 'inline-block' : 'none';
    }
    if (modalCount) modalCount.textContent = count;
    document.querySelectorAll('.block-banner-count').forEach(el => {
        el.textContent = count;
    });
}

function addBlockedName(name) {
    if (!name || !name.trim()) {
        return false;
    }
    const cleanName = name.trim();
    const lower = cleanName.toLowerCase();
    if (blockedStationNames.some(b => b.toLowerCase() === lower)) {
        return false;
    }
    blockedStationNames.push(cleanName);
    saveBlockedNames();
    renderBlockedNamesList();
    refreshStationsAfterBlockChange();
    return true;
}

function removeBlockedName(index) {
    if (index >= 0 && index < blockedStationNames.length) {
        blockedStationNames.splice(index, 1);
        saveBlockedNames();
        renderBlockedNamesList();
        refreshStationsAfterBlockChange();
    }
}
window.removeBlockedName = removeBlockedName;

function unblockAllNames() {
    if (blockedStationNames.length === 0) {
        return;
    }
    blockedStationNames = [];
    saveBlockedNames();
    renderBlockedNamesList();
    refreshStationsAfterBlockChange();
}

function refreshStationsAfterBlockChange() {
    const gridScroll = stationsGrid ? stationsGrid.scrollTop : 0;
    const quickScroll = quickPlaylistList ? quickPlaylistList.scrollTop : 0;
    const fullScroll = fullPlaylistList ? fullPlaylistList.scrollTop : 0;

    const prevSource = currentSource;
    const prevActiveStation = getActiveStation();

    const baseList = rawFetchedStations.length > 0 ? rawFetchedStations : currentStations;
    currentStations = filterStationsList(baseList, lastCountry || '', lastTag || '');
    if (resultsCount) {
        resultsCount.textContent = `${currentStations.length} stations found`;
    }

    if (prevActiveStation && isNameBlocked(prevActiveStation.name)) {
        stopRadioStream();
        if (prevSource === 'search') {
            currentStationIndex = currentStations.length > 0 ? 0 : -1;
            if (currentStations.length > 0) {
                updatePlayerUI(currentStations[0]);
                if (playerStatus) playerStatus.textContent = 'Stopped';
            }
        } else if (prevSource === 'playlist') {
            const nextUnblockedIdx = currentPlaylist.findIndex(s => !isNameBlocked(s?.name));
            currentStationIndex = nextUnblockedIdx;
            if (nextUnblockedIdx >= 0) {
                updatePlayerUI(currentPlaylist[nextUnblockedIdx]);
                if (playerStatus) playerStatus.textContent = 'Stopped';
            }
        }
    } else if (prevSource === 'search' && prevActiveStation) {
        const updatedIndex = currentStations.findIndex(s => isSameStation(s, prevActiveStation));
        if (updatedIndex > -1) {
            currentStationIndex = updatedIndex;
        }
    }

    renderStations();
    renderPlaylist();

    if (stationsGrid) stationsGrid.scrollTop = gridScroll;
    if (quickPlaylistList) quickPlaylistList.scrollTop = quickScroll;
    if (fullPlaylistList) fullPlaylistList.scrollTop = fullScroll;
}

function renderBlockedNamesList() {
    const container = document.getElementById('blocked-names-list-container');
    if (!container) return;
    updateBlockedBadge();
    if (blockedStationNames.length === 0) {
        container.innerHTML = `<div class="empty-state" style="padding: 1rem;"><p style="font-size: 0.85rem; color: var(--text-muted);">No blocked station names.</p></div>`;
        return;
    }
    container.innerHTML = blockedStationNames.map((name, idx) => `
        <div class="blocked-name-item">
            <span class="blocked-name-text">${escapeHtml(name)}</span>
            <button class="unblock-btn" onclick="removeBlockedName(${idx})" title="Unblock station">
                <i data-lucide="x" style="width: 14px; height: 14px;"></i>
                <span>Unblock</span>
            </button>
        </div>
    `).join('');
    if (window.lucide) lucide.createIcons();
}

function setupBlockRadioModal() {
    const blockBtn = document.getElementById('block-radio-setting-btn');
    const modal = document.getElementById('block-radio-modal');
    const closeBtn = document.getElementById('close-block-radio-modal');
    const doneBtn = document.getElementById('block-modal-done-btn');
    const submitBtn = document.getElementById('submit-block-name-btn');
    const input = document.getElementById('block-station-name-input');
    const unblockAllBtn = document.getElementById('unblock-all-names-btn');

    if (blockBtn) {
        blockBtn.onclick = (e) => {
            if (e.target && e.target.closest('#open-block-list-modal-btn')) return;
            e.stopPropagation();
            toggleBlockRadioMode();
        };
    }

    const closeModal = () => {
        if (modal) modal.classList.add('hidden');
    };

    if (closeBtn) closeBtn.onclick = closeModal;
    if (doneBtn) doneBtn.onclick = closeModal;

    if (modal) {
        modal.onclick = (e) => {
            if (e.target === modal) closeModal();
        };
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
                closeModal();
            }
        });
    }

    const handleAdd = () => {
        if (!input) return;
        const val = input.value;
        if (addBlockedName(val)) {
            input.value = '';
        }
    };

    if (submitBtn) {
        submitBtn.onclick = handleAdd;
    }

    if (input) {
        input.onkeydown = (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleAdd();
            }
        };
    }

    if (unblockAllBtn) {
        unblockAllBtn.onclick = unblockAllNames;
    }

    updateBlockRadioUI();
    updateBlockedBadge();
}

function setupHowToPlayModal() {
    const infoBtn = document.getElementById('header-info-btn');
    const modal = document.getElementById('how-to-play-modal');
    const closeBtn = document.getElementById('close-how-to-play-modal');
    const doneBtn = document.getElementById('how-to-play-done-btn');

    if (!infoBtn || !modal) return;

    const openModal = () => {
        modal.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
    };

    const closeModal = () => {
        modal.classList.add('hidden');
    };

    infoBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (doneBtn) doneBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
            closeModal();
        }
    });
}


