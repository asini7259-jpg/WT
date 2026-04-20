/* ========================================
   TGSRTC Bus Tracker — Simulated Data
   Realistic Hyderabad / Telangana Routes
   ======================================== */

const HYDERABAD_CENTER = [17.3850, 78.4867];

// Major bus stops with coordinates
const BUS_STOPS = [
    { id: 'mgbs', name: 'MGBS (Mahatma Gandhi Bus Station)', lat: 17.3784, lng: 78.4866, zone: 'central' },
    { id: 'jbs', name: 'JBS (Jubilee Bus Station)', lat: 17.4505, lng: 78.4990, zone: 'north' },
    { id: 'secunderabad', name: 'Secunderabad Railway Station', lat: 17.4344, lng: 78.5013, zone: 'north' },
    { id: 'koti', name: 'Koti', lat: 17.3870, lng: 78.4935, zone: 'central' },
    { id: 'abids', name: 'Abids', lat: 17.3924, lng: 78.4749, zone: 'central' },
    { id: 'nampally', name: 'Nampally', lat: 17.3920, lng: 78.4694, zone: 'central' },
    { id: 'charminar', name: 'Charminar', lat: 17.3616, lng: 78.4747, zone: 'south' },
    { id: 'mehdipatnam', name: 'Mehdipatnam', lat: 17.3942, lng: 78.4429, zone: 'west' },
    { id: 'ameerpet', name: 'Ameerpet', lat: 17.4374, lng: 78.4482, zone: 'west' },
    { id: 'kukatpally', name: 'Kukatpally', lat: 17.4946, lng: 78.3996, zone: 'west' },
    { id: 'lb_nagar', name: 'LB Nagar', lat: 17.3497, lng: 78.5520, zone: 'east' },
    { id: 'dilsukhnagar', name: 'Dilsukhnagar', lat: 17.3687, lng: 78.5257, zone: 'east' },
    { id: 'uppal', name: 'Uppal', lat: 17.4012, lng: 78.5586, zone: 'east' },
    { id: 'ecil', name: 'ECIL X Roads', lat: 17.4581, lng: 78.5571, zone: 'east' },
    { id: 'hitec_city', name: 'HITEC City', lat: 17.4435, lng: 78.3772, zone: 'west' },
    { id: 'madhapur', name: 'Madhapur', lat: 17.4486, lng: 78.3908, zone: 'west' },
    { id: 'gachibowli', name: 'Gachibowli', lat: 17.4401, lng: 78.3489, zone: 'west' },
    { id: 'miyapur', name: 'Miyapur', lat: 17.4969, lng: 78.3548, zone: 'west' },
    { id: 'kondapur', name: 'Kondapur', lat: 17.4630, lng: 78.3704, zone: 'west' },
    { id: 'begumpet', name: 'Begumpet', lat: 17.4437, lng: 78.4680, zone: 'north' },
    { id: 'lakdikapul', name: 'Lakdikapul', lat: 17.4001, lng: 78.4611, zone: 'central' },
    { id: 'panjagutta', name: 'Panjagutta', lat: 17.4265, lng: 78.4518, zone: 'west' },
    { id: 'tolichowki', name: 'Tolichowki', lat: 17.4072, lng: 78.4219, zone: 'west' },
    { id: 'chandrayangutta', name: 'Chandrayangutta', lat: 17.3338, lng: 78.5063, zone: 'south' },
    { id: 'vanasthalipuram', name: 'Vanasthalipuram', lat: 17.3345, lng: 78.5439, zone: 'south' },
    { id: 'shamshabad', name: 'Shamshabad (Airport)', lat: 17.2403, lng: 78.4294, zone: 'south' },
    { id: 'kompally', name: 'Kompally', lat: 17.5400, lng: 78.4868, zone: 'north' },
    { id: 'alwal', name: 'Alwal', lat: 17.5002, lng: 78.5098, zone: 'north' },
    { id: 'tarnaka', name: 'Tarnaka', lat: 17.4277, lng: 78.5370, zone: 'east' },
    { id: 'malkajgiri', name: 'Malkajgiri', lat: 17.4519, lng: 78.5253, zone: 'north' },
    { id: 'warangal', name: 'Warangal Bus Station', lat: 17.9784, lng: 79.5941, zone: 'intercity' },
    { id: 'karimnagar', name: 'Karimnagar Bus Station', lat: 18.4386, lng: 79.1288, zone: 'intercity' },
    { id: 'nizamabad', name: 'Nizamabad Bus Station', lat: 18.6725, lng: 78.0940, zone: 'intercity' },
    { id: 'khammam', name: 'Khammam Bus Station', lat: 17.2473, lng: 80.1514, zone: 'intercity' },
    { id: 'nalgonda', name: 'Nalgonda Bus Station', lat: 17.0583, lng: 79.2671, zone: 'intercity' },
    { id: 'siddipet', name: 'Siddipet Bus Station', lat: 18.1018, lng: 78.8520, zone: 'intercity' },
    { id: 'medak', name: 'Medak Bus Station', lat: 18.0456, lng: 78.2643, zone: 'intercity' },
    // Interstate stops
    { id: 'vijayawada', name: 'Vijayawada (Pandit Nehru)', lat: 16.5062, lng: 80.6480, zone: 'interstate' },
    { id: 'tirupati', name: 'Tirupati Bus Station', lat: 13.6288, lng: 79.4192, zone: 'interstate' },
    { id: 'visakhapatnam', name: 'Visakhapatnam (RTC Complex)', lat: 17.7215, lng: 83.3013, zone: 'interstate' },
    { id: 'bangalore', name: 'Bangalore (Majestic)', lat: 12.9772, lng: 77.5720, zone: 'interstate' },
    { id: 'chennai', name: 'Chennai (CMBT)', lat: 13.0694, lng: 80.2000, zone: 'interstate' },
    { id: 'mumbai', name: 'Mumbai (Dadar)', lat: 19.0178, lng: 72.8478, zone: 'interstate' },
    { id: 'pune', name: 'Pune (Shivajinagar)', lat: 18.5314, lng: 73.8446, zone: 'interstate' },
    { id: 'nagpur', name: 'Nagpur Bus Station', lat: 21.1458, lng: 79.0882, zone: 'interstate' },
    { id: 'goa', name: 'Goa (Panaji)', lat: 15.4989, lng: 73.8278, zone: 'interstate' },
    { id: 'shirdi', name: 'Shirdi Bus Stand', lat: 19.7660, lng: 74.4776, zone: 'interstate' },
    { id: 'kurnool', name: 'Kurnool Bus Station', lat: 15.8281, lng: 78.0373, zone: 'interstate' },
    { id: 'guntur', name: 'Guntur Bus Station', lat: 16.3067, lng: 80.4365, zone: 'interstate' },
    { id: 'rajahmundry', name: 'Rajahmundry Bus Station', lat: 17.0005, lng: 81.8040, zone: 'interstate' },
    { id: 'nellore', name: 'Nellore Bus Station', lat: 14.4426, lng: 79.9865, zone: 'interstate' },
    { id: 'mysore', name: 'Mysuru (KSRTC)', lat: 12.2958, lng: 76.6394, zone: 'interstate' },
    { id: 'hubli', name: 'Hubli-Dharwad Bus Station', lat: 15.3647, lng: 75.1240, zone: 'interstate' },
    { id: 'panaji', name: 'Panaji Bus Stand (Goa)', lat: 15.4989, lng: 73.8278, zone: 'interstate' },
    { id: 'margao', name: 'Margao Bus Stand (Goa)', lat: 15.2730, lng: 73.9580, zone: 'interstate' },
    { id: 'belagavi', name: 'Belagavi Bus Station', lat: 15.8497, lng: 74.4977, zone: 'interstate' },
];

// Route definitions
const ROUTES = [
    // City Routes
    {
        id: 'R1', number: '5K', name: 'Koti → Kukatpally', type: 'city', category: 'ordinary',
        color: '#3B82F6',
        stops: ['koti', 'abids', 'nampally', 'lakdikapul', 'ameerpet', 'kukatpally'],
        distance: '18 km', duration: '55 min', frequency: '10 min',
        firstBus: '05:30', lastBus: '22:30', fare: '₹25-40'
    },
    {
        id: 'R2', number: '10H', name: 'MGBS → HITEC City', type: 'city', category: 'express',
        color: '#FF6B35',
        stops: ['mgbs', 'koti', 'lakdikapul', 'mehdipatnam', 'tolichowki', 'gachibowli', 'hitec_city'],
        distance: '24 km', duration: '70 min', frequency: '12 min',
        firstBus: '05:00', lastBus: '23:00', fare: '₹30-55'
    },
    {
        id: 'R3', number: '65', name: 'JBS → LB Nagar', type: 'city', category: 'ordinary',
        color: '#3B82F6',
        stops: ['jbs', 'secunderabad', 'tarnaka', 'uppal', 'dilsukhnagar', 'lb_nagar'],
        distance: '22 km', duration: '65 min', frequency: '8 min',
        firstBus: '04:45', lastBus: '22:45', fare: '₹20-35'
    },
    {
        id: 'R4', number: '127', name: 'Secunderabad → Mehdipatnam', type: 'city', category: 'ordinary',
        color: '#3B82F6',
        stops: ['secunderabad', 'begumpet', 'panjagutta', 'ameerpet', 'mehdipatnam'],
        distance: '14 km', duration: '45 min', frequency: '10 min',
        firstBus: '05:15', lastBus: '22:15', fare: '₹15-30'
    },
    {
        id: 'R5', number: '216', name: 'MGBS → Miyapur', type: 'city', category: 'express',
        color: '#FF6B35',
        stops: ['mgbs', 'nampally', 'lakdikapul', 'panjagutta', 'ameerpet', 'kukatpally', 'miyapur'],
        distance: '28 km', duration: '80 min', frequency: '15 min',
        firstBus: '05:00', lastBus: '23:00', fare: '₹30-50'
    },
    {
        id: 'R6', number: '290', name: 'JBS → Gachibowli', type: 'city', category: 'metro',
        color: '#9333EA',
        stops: ['jbs', 'begumpet', 'ameerpet', 'madhapur', 'hitec_city', 'gachibowli'],
        distance: '20 km', duration: '60 min', frequency: '12 min',
        firstBus: '06:00', lastBus: '22:00', fare: '₹35-55'
    },
    {
        id: 'R7', number: '47', name: 'MGBS → Charminar → Chandrayangutta', type: 'city', category: 'ordinary',
        color: '#3B82F6',
        stops: ['mgbs', 'koti', 'charminar', 'chandrayangutta', 'vanasthalipuram'],
        distance: '12 km', duration: '40 min', frequency: '7 min',
        firstBus: '05:00', lastBus: '23:30', fare: '₹10-25'
    },
    {
        id: 'R8', number: '38', name: 'Mehdipatnam → Secunderabad', type: 'city', category: 'ac',
        color: '#22C55E',
        stops: ['mehdipatnam', 'lakdikapul', 'nampally', 'abids', 'koti', 'secunderabad'],
        distance: '16 km', duration: '50 min', frequency: '20 min',
        firstBus: '06:30', lastBus: '21:30', fare: '₹45-70'
    },
    // Suburban Routes
    {
        id: 'R9', number: '300', name: 'MGBS → Shamshabad Airport', type: 'suburban', category: 'ac',
        color: '#22C55E',
        stops: ['mgbs', 'nampally', 'lakdikapul', 'mehdipatnam', 'shamshabad'],
        distance: '32 km', duration: '60 min', frequency: '30 min',
        firstBus: '04:00', lastBus: '23:30', fare: '₹80-120'
    },
    {
        id: 'R10', number: '212', name: 'MGBS → ECIL → Kompally', type: 'suburban', category: 'express',
        color: '#FF6B35',
        stops: ['mgbs', 'koti', 'tarnaka', 'malkajgiri', 'ecil', 'alwal', 'kompally'],
        distance: '30 km', duration: '75 min', frequency: '15 min',
        firstBus: '05:00', lastBus: '22:00', fare: '₹30-45'
    },
    {
        id: 'R11', number: '195', name: 'Kondapur → Dilsukhnagar', type: 'suburban', category: 'ordinary',
        color: '#3B82F6',
        stops: ['kondapur', 'madhapur', 'ameerpet', 'panjagutta', 'lakdikapul', 'nampally', 'abids', 'koti', 'dilsukhnagar'],
        distance: '26 km', duration: '85 min', frequency: '12 min',
        firstBus: '05:30', lastBus: '22:00', fare: '₹25-40'
    },
    // Intercity Routes
    {
        id: 'R12', number: 'EXP-1', name: 'Hyderabad → Warangal Express', type: 'intercity', category: 'express',
        color: '#FF6B35',
        stops: ['mgbs', 'lb_nagar', 'nalgonda', 'warangal'],
        distance: '148 km', duration: '3h 30m', frequency: '30 min',
        firstBus: '05:00', lastBus: '23:00', fare: '₹180-250'
    },
    {
        id: 'R13', number: 'EXP-5', name: 'Hyderabad → Karimnagar', type: 'intercity', category: 'metro',
        color: '#9333EA',
        stops: ['jbs', 'kompally', 'siddipet', 'karimnagar'],
        distance: '162 km', duration: '3h 45m', frequency: '45 min',
        firstBus: '05:30', lastBus: '22:30', fare: '₹200-300'
    },
    {
        id: 'R14', number: 'EXP-8', name: 'Hyderabad → Nizamabad', type: 'intercity', category: 'express',
        color: '#FF6B35',
        stops: ['jbs', 'kompally', 'medak', 'nizamabad'],
        distance: '175 km', duration: '4h', frequency: '60 min',
        firstBus: '05:00', lastBus: '21:30', fare: '₹220-320'
    },
    {
        id: 'R15', number: 'EXP-3', name: 'Hyderabad → Khammam', type: 'intercity', category: 'ac',
        color: '#22C55E',
        stops: ['mgbs', 'lb_nagar', 'nalgonda', 'khammam'],
        distance: '195 km', duration: '4h 15m', frequency: '60 min',
        firstBus: '06:00', lastBus: '22:00', fare: '₹280-400'
    },
    {
        id: 'R16', number: '7H', name: 'Dilsukhnagar → HITEC City', type: 'city', category: 'express',
        color: '#FF6B35',
        stops: ['dilsukhnagar', 'koti', 'abids', 'nampally', 'lakdikapul', 'panjagutta', 'ameerpet', 'madhapur', 'hitec_city'],
        distance: '27 km', duration: '75 min', frequency: '10 min',
        firstBus: '05:30', lastBus: '22:30', fare: '₹35-50'
    },
    // ========= INTERSTATE ROUTES =========
    // APSRTC Routes
    {
        id: 'IS1', number: 'AP-101', name: 'Hyderabad → Vijayawada', type: 'interstate', category: 'ac-sleeper',
        color: '#0EA5E9', operator: 'APSRTC', busType: 'AC Sleeper',
        stops: ['mgbs', 'nalgonda', 'guntur', 'vijayawada'],
        distance: '275 km', duration: '5h 30m', frequency: '30 min',
        firstBus: '05:00', lastBus: '23:30', fare: '₹550-800'
    },
    {
        id: 'IS2', number: 'AP-201', name: 'Hyderabad → Tirupati', type: 'interstate', category: 'sleeper',
        color: '#8B5CF6', operator: 'APSRTC', busType: 'Non-AC Sleeper',
        stops: ['mgbs', 'kurnool', 'nellore', 'tirupati'],
        distance: '580 km', duration: '10h', frequency: '60 min',
        firstBus: '17:00', lastBus: '23:00', fare: '₹650-900'
    },
    {
        id: 'IS3', number: 'AP-301', name: 'Hyderabad → Visakhapatnam', type: 'interstate', category: 'ac',
        color: '#22C55E', operator: 'APSRTC', busType: 'AC Seater',
        stops: ['mgbs', 'warangal', 'rajahmundry', 'visakhapatnam'],
        distance: '620 km', duration: '10h 30m', frequency: '45 min',
        firstBus: '06:00', lastBus: '22:00', fare: '₹700-1050'
    },
    {
        id: 'IS4', number: 'AP-102', name: 'Hyderabad → Vijayawada (Semi-Sleeper)', type: 'interstate', category: 'semi-sleeper',
        color: '#F97316', operator: 'APSRTC', busType: 'Semi-Sleeper',
        stops: ['mgbs', 'nalgonda', 'guntur', 'vijayawada'],
        distance: '275 km', duration: '5h 30m', frequency: '30 min',
        firstBus: '05:00', lastBus: '23:30', fare: '₹400-600'
    },
    // KSRTC Routes (Karnataka)
    {
        id: 'IS5', number: 'KA-501', name: 'Hyderabad → Bangalore', type: 'interstate', category: 'ac-sleeper',
        color: '#DC2626', operator: 'KSRTC', busType: 'AC Sleeper (Airavat)',
        stops: ['jbs', 'mgbs', 'kurnool', 'bangalore'],
        distance: '570 km', duration: '9h', frequency: '60 min',
        firstBus: '17:00', lastBus: '23:30', fare: '₹900-1400'
    },
    {
        id: 'IS6', number: 'KA-502', name: 'Hyderabad → Bangalore (Seater)', type: 'interstate', category: 'seater',
        color: '#3B82F6', operator: 'KSRTC', busType: 'Non-AC Seater',
        stops: ['jbs', 'mgbs', 'kurnool', 'bangalore'],
        distance: '570 km', duration: '10h', frequency: '60 min',
        firstBus: '17:00', lastBus: '22:00', fare: '₹500-700'
    },
    {
        id: 'IS7', number: 'KA-601', name: 'Hyderabad → Mysuru', type: 'interstate', category: 'semi-sleeper',
        color: '#F97316', operator: 'KSRTC', busType: 'Semi-Sleeper',
        stops: ['mgbs', 'kurnool', 'bangalore', 'mysore'],
        distance: '680 km', duration: '12h', frequency: '120 min',
        firstBus: '16:00', lastBus: '20:00', fare: '₹800-1100'
    },
    {
        id: 'IS8', number: 'KA-701', name: 'Hyderabad → Hubli', type: 'interstate', category: 'sleeper',
        color: '#8B5CF6', operator: 'KSRTC', busType: 'Non-AC Sleeper',
        stops: ['mgbs', 'kurnool', 'hubli'],
        distance: '540 km', duration: '10h', frequency: '120 min',
        firstBus: '18:00', lastBus: '22:00', fare: '₹600-850'
    },
    // SETC Routes (Tamil Nadu)
    {
        id: 'IS9', number: 'TN-801', name: 'Hyderabad → Chennai', type: 'interstate', category: 'ac-sleeper',
        color: '#0EA5E9', operator: 'SETC (TN)', busType: 'AC Sleeper',
        stops: ['mgbs', 'kurnool', 'nellore', 'chennai'],
        distance: '790 km', duration: '12h', frequency: '60 min',
        firstBus: '16:00', lastBus: '22:00', fare: '₹1100-1600'
    },
    {
        id: 'IS10', number: 'TN-802', name: 'Hyderabad → Chennai (Semi-Sleeper)', type: 'interstate', category: 'semi-sleeper',
        color: '#F97316', operator: 'SETC (TN)', busType: 'Semi-Sleeper',
        stops: ['mgbs', 'kurnool', 'nellore', 'chennai'],
        distance: '790 km', duration: '13h', frequency: '60 min',
        firstBus: '16:00', lastBus: '21:00', fare: '₹750-1000'
    },
    // MSRTC Routes (Maharashtra)
    {
        id: 'IS11', number: 'MH-901', name: 'Hyderabad → Mumbai', type: 'interstate', category: 'ac-sleeper',
        color: '#DC2626', operator: 'MSRTC', busType: 'AC Sleeper (Shivneri)',
        stops: ['mgbs', 'nalgonda', 'pune', 'mumbai'],
        distance: '710 km', duration: '12h', frequency: '60 min',
        firstBus: '16:00', lastBus: '22:00', fare: '₹1200-1800'
    },
    {
        id: 'IS12', number: 'MH-902', name: 'Hyderabad → Pune', type: 'interstate', category: 'sleeper',
        color: '#8B5CF6', operator: 'MSRTC', busType: 'Non-AC Sleeper',
        stops: ['mgbs', 'nalgonda', 'pune'],
        distance: '560 km', duration: '10h', frequency: '90 min',
        firstBus: '17:00', lastBus: '22:00', fare: '₹650-950'
    },
    {
        id: 'IS13', number: 'MH-903', name: 'Hyderabad → Nagpur', type: 'interstate', category: 'ac',
        color: '#22C55E', operator: 'MSRTC', busType: 'AC Seater',
        stops: ['jbs', 'nizamabad', 'nagpur'],
        distance: '500 km', duration: '9h', frequency: '120 min',
        firstBus: '06:00', lastBus: '20:00', fare: '₹700-1000'
    },
    {
        id: 'IS14', number: 'MH-904', name: 'Hyderabad → Shirdi', type: 'interstate', category: 'semi-sleeper',
        color: '#F97316', operator: 'MSRTC', busType: 'Semi-Sleeper',
        stops: ['mgbs', 'nalgonda', 'shirdi'],
        distance: '580 km', duration: '11h', frequency: '120 min',
        firstBus: '17:00', lastBus: '21:00', fare: '₹650-900'
    },
    {
        id: 'IS15', number: 'MH-905', name: 'Hyderabad → Goa', type: 'interstate', category: 'ac-sleeper',
        color: '#0EA5E9', operator: 'MSRTC', busType: 'AC Sleeper',
        stops: ['mgbs', 'kurnool', 'hubli', 'goa'],
        distance: '660 km', duration: '12h', frequency: '120 min',
        firstBus: '16:00', lastBus: '20:00', fare: '₹1000-1500'
    },
    // TGSRTC Premium Interstate
    {
        id: 'IS16', number: 'TG-P01', name: 'Hyderabad → Bangalore (Premium)', type: 'interstate', category: 'ac-sleeper',
        color: '#0EA5E9', operator: 'TGSRTC', busType: 'AC Sleeper (Garuda Plus)',
        stops: ['mgbs', 'kurnool', 'bangalore'],
        distance: '570 km', duration: '8h 30m', frequency: '60 min',
        firstBus: '18:00', lastBus: '23:00', fare: '₹1100-1600'
    },
    {
        id: 'IS17', number: 'TG-P02', name: 'Hyderabad → Chennai (Premium)', type: 'interstate', category: 'ac-sleeper',
        color: '#0EA5E9', operator: 'TGSRTC', busType: 'AC Sleeper (Garuda Plus)',
        stops: ['mgbs', 'kurnool', 'nellore', 'chennai'],
        distance: '790 km', duration: '11h', frequency: '120 min',
        firstBus: '17:00', lastBus: '21:00', fare: '₹1300-1800'
    },
    {
        id: 'IS18', number: 'TG-S01', name: 'Hyderabad → Vijayawada (Seater)', type: 'interstate', category: 'seater',
        color: '#3B82F6', operator: 'TGSRTC', busType: 'Non-AC Seater',
        stops: ['jbs', 'mgbs', 'nalgonda', 'guntur', 'vijayawada'],
        distance: '275 km', duration: '6h', frequency: '30 min',
        firstBus: '05:00', lastBus: '22:00', fare: '₹250-380'
    },
     // New Connecting Routes for Transfers
    {
        id: 'IS19', number: 'KA-G01', name: 'Bangalore → Goa (Panaji)', type: 'interstate', category: 'ac-sleeper',
        color: '#DC2626', operator: 'KSRTC', busType: 'Ambaari Dream Class',
        stops: ['bangalore', 'hubli', 'belagavi', 'panaji'],
        distance: '580 km', duration: '11h 30m', frequency: '120 min',
        firstBus: '18:00', lastBus: '22:00', fare: '₹1200-1600'
    },
    {
        id: 'IS20', number: 'MH-P01', name: 'Pune → Mumbai (AC)', type: 'interstate', category: 'ac',
        color: '#DC2626', operator: 'MSRTC', busType: 'Shivneri AC',
        stops: ['pune', 'mumbai'],
        distance: '150 km', duration: '3h 30m', frequency: '30 min',
        firstBus: '05:00', lastBus: '23:00', fare: '₹450-550'
    },
    {
        id: 'IS21', number: 'KA-H01', name: 'Hubli → Panaji (Goa)', type: 'interstate', category: 'express',
        color: '#FF6B35', operator: 'KSRTC', busType: 'Karnataka Sarige',
        stops: ['hubli', 'belagavi', 'panaji'],
        distance: '180 km', duration: '4h 30m', frequency: '60 min',
        firstBus: '06:00', lastBus: '21:00', fare: '₹200-300'
    },
];

// Generate simulated active buses
function generateBuses() {
    const buses = [];
    let id = 1;

    ROUTES.forEach(route => {
        const busCount = route.type === 'intercity' ? 2 : (Math.random() > 0.4 ? 3 : 2);
        for (let i = 0; i < busCount; i++) {
            const progress = Math.random();
            const stopCoords = route.stops.map(sId => {
                const stop = BUS_STOPS.find(s => s.id === sId);
                return stop ? [stop.lat, stop.lng] : null;
            }).filter(Boolean);

            if (stopCoords.length < 2) return;

            // Interpolate position along route
            const totalSegments = stopCoords.length - 1;
            const segment = Math.floor(progress * totalSegments);
            const segProgress = (progress * totalSegments) - segment;
            const segIdx = Math.min(segment, totalSegments - 1);

            const lat = stopCoords[segIdx][0] + (stopCoords[Math.min(segIdx + 1, totalSegments)][0] - stopCoords[segIdx][0]) * segProgress;
            const lng = stopCoords[segIdx][1] + (stopCoords[Math.min(segIdx + 1, totalSegments)][1] - stopCoords[segIdx][1]) * segProgress;

            // Add some randomness to position
            const jitterLat = (Math.random() - 0.5) * 0.005;
            const jitterLng = (Math.random() - 0.5) * 0.005;

            const statuses = ['running', 'running', 'running', 'delayed', 'running'];
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const speed = status === 'delayed' ? Math.floor(Math.random() * 15) + 5 : Math.floor(Math.random() * 30) + 20;

            const nextStopIdx = Math.min(segIdx + 1, route.stops.length - 1);
            const nextStop = BUS_STOPS.find(s => s.id === route.stops[nextStopIdx]);

            buses.push({
                id: `BUS-${String(id).padStart(3, '0')}`,
                routeId: route.id,
                routeNumber: route.number,
                routeName: route.name,
                category: route.category,
                type: route.type,
                lat: lat + jitterLat,
                lng: lng + jitterLng,
                speed: speed,
                status: status,
                progress: progress,
                occupancy: Math.floor(Math.random() * 100),
                nextStop: nextStop ? nextStop.name : 'Terminal',
                etaNextStop: Math.floor(Math.random() * 15) + 1,
                driver: generateDriverName(),
                regNumber: `TS ${String(Math.floor(Math.random() * 15) + 1).padStart(2, '0')} ${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))} ${String(Math.floor(Math.random() * 9000) + 1000)}`,
            });
            id++;
        }
    });

    return buses;
}

function generateDriverName() {
    const firstNames = ['Ravi', 'Suresh', 'Venkat', 'Krishna', 'Naresh', 'Mahesh', 'Rajesh', 'Ganesh', 'Srinivas', 'Ramesh', 'Mohan', 'Anil', 'Vijay', 'Prasad', 'Harish'];
    const lastNames = ['Kumar', 'Reddy', 'Rao', 'Sharma', 'Singh', 'Naidu', 'Gupta', 'Prasad', 'Babu', 'Verma'];
    return `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
}

// Service Alerts
const SERVICE_ALERTS = [
    { type: 'warning', title: 'Route 216 Diverted', text: 'Due to road work near Ameerpet, Route 216 is diverted via SR Nagar. Expect 10 min delay.', time: '12 min ago' },
    { type: 'info', title: 'Extra Buses on Route 10H', text: 'Additional buses deployed on MGBS → HITEC City route during peak hours.', time: '25 min ago' },
    { type: 'danger', title: 'Route EXP-8 Cancelled', text: '9:30 PM departure to Nizamabad cancelled due to mechanical issues. Next bus at 10:30 PM.', time: '45 min ago' },
    { type: 'info', title: 'New AC Service Launched', text: 'AC Deluxe service now available on Mehdipatnam → Secunderabad route.', time: '1 hour ago' },
    { type: 'warning', title: 'Traffic Alert - Tank Bund', text: 'Heavy traffic near Tank Bund. Routes passing through this area may experience 15 min delay.', time: '2 hours ago' },
];

// Generate upcoming arrivals for a stop
function generateArrivals(stopId) {
    const stop = BUS_STOPS.find(s => s.id === stopId);
    if (!stop) return [];

    const relevantRoutes = ROUTES.filter(r => r.stops.includes(stopId));
    const arrivals = [];

    relevantRoutes.forEach(route => {
        const count = route.type === 'intercity' ? 1 : 2;
        for (let i = 0; i < count; i++) {
            const eta = Math.floor(Math.random() * 35) + 1;
            const delayChance = Math.random();
            let status, delay;
            if (delayChance > 0.75) {
                status = 'delayed';
                delay = Math.floor(Math.random() * 10) + 3;
            } else if (delayChance > 0.9) {
                status = 'late';
                delay = Math.floor(Math.random() * 15) + 10;
            } else {
                status = 'on-time';
                delay = 0;
            }

            arrivals.push({
                routeId: route.id,
                routeNumber: route.number,
                routeName: route.name,
                category: route.category,
                type: route.type,
                eta: eta,
                status: status,
                delay: delay,
                platform: Math.floor(Math.random() * 12) + 1,
            });
        }
    });

    return arrivals.sort((a, b) => a.eta - b.eta);
}

// ========== BOOKING DATA ==========

// Fare table per category (base fare per km)
const FARE_RATES = {
    ordinary: { perKm: 1.2, min: 15 },
    express: { perKm: 1.8, min: 25 },
    ac: { perKm: 3.5, min: 60 },
    metro: { perKm: 2.8, min: 45 },
    sleeper: { perKm: 2.2, min: 200 },
    'ac-sleeper': { perKm: 4.0, min: 400 },
    'semi-sleeper': { perKm: 2.6, min: 150 },
    seater: { perKm: 1.5, min: 100 },
};

// Tatkal-eligible routes (long distance intercity)
const TATKAL_ROUTES = ['R12', 'R13', 'R14', 'R15', 'IS1', 'IS5', 'IS9', 'IS11', 'IS16', 'IS17'];
const TATKAL_SURCHARGE = 1.5; // 50% extra

// Generate departure schedules for a route
function generateDepartures(route, dateStr) {
    const departures = [];
    const startH = parseInt(route.firstBus.split(':')[0]);
    const endH = parseInt(route.lastBus.split(':')[0]);
    const freqMin = parseInt(route.frequency) || 30;
    const distKm = parseInt(route.distance) || 20;
    const rate = FARE_RATES[route.category] || FARE_RATES.ordinary;
    const baseFare = Math.max(rate.min, Math.round(distKm * rate.perKm));
    const isTatkal = TATKAL_ROUTES.includes(route.id);

    let depId = 1;
    for (let h = startH; h <= endH; h++) {
        for (let m = 0; m < 60; m += freqMin) {
            const time = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
            const totalSeats = route.category === 'ac-sleeper' ? 30 : route.category === 'sleeper' ? 36 : route.category === 'semi-sleeper' ? 40 : route.category === 'ac' ? 36 : route.category === 'metro' ? 40 : route.category === 'seater' ? 54 : 50;
            const booked = Math.floor(Math.random() * totalSeats * 0.8);
            const available = totalSeats - booked;

            departures.push({
                depId: `${route.id}-D${depId}`,
                routeId: route.id,
                routeNumber: route.number,
                routeName: route.name,
                category: route.category,
                type: route.type,
                departure: time,
                duration: route.duration,
                distance: route.distance,
                fare: baseFare,
                tatkalFare: isTatkal ? Math.round(baseFare * TATKAL_SURCHARGE) : null,
                isTatkal: isTatkal,
                totalSeats: totalSeats,
                bookedSeats: booked,
                availableSeats: available,
                busReg: `TS ${String(Math.floor(Math.random() * 15) + 1).padStart(2, '0')} ${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))} ${String(Math.floor(Math.random() * 9000) + 1000)}`,
                amenities: getAmenities(route.category),
            });
            depId++;
        }
    }
    return departures;
}

function getAmenities(category) {
    const base = ['GPS Tracking'];
    if (category === 'ac-sleeper') return [...base, 'AC', 'Sleeper Berth', 'Blanket & Pillow', 'Charging Point', 'Water Bottle', 'Curtains'];
    if (category === 'sleeper') return [...base, 'Sleeper Berth', 'Blanket', 'Curtains', 'Reading Light'];
    if (category === 'semi-sleeper') return [...base, 'Reclining Seats (45°)', 'Charging Point', 'Curtains', 'Luggage Rack'];
    if (category === 'seater') return [...base, 'Standard Seats', 'Luggage Rack'];
    if (category === 'ac') return [...base, 'AC', 'Charging Point', 'Water Bottle', 'Reclining Seats'];
    if (category === 'metro') return [...base, 'Semi-Sleeper', 'Curtains', 'Reading Light', 'Charging Point'];
    if (category === 'express') return [...base, 'Cushioned Seats', 'Luggage Rack'];
    return [...base, 'Standard Seats'];
}

// Generate seat layout for a bus
function generateSeatLayout(totalSeats, bookedCount) {
    const cols = 5; // 2 + aisle + 2 pattern
    const rows = Math.ceil(totalSeats / 4); // 4 actual seats per row (col 3 is aisle)
    const seats = [];
    let seatNum = 1;
    const bookedSet = new Set();
    const ladiesSet = new Set();

    // Randomly mark some seats as booked
    while (bookedSet.size < bookedCount && bookedSet.size < totalSeats) {
        bookedSet.add(Math.floor(Math.random() * totalSeats) + 1);
    }

    // Reserve last 2 rows left side for ladies
    const ladiesStart = (rows - 2) * 4 + 1;
    for (let i = ladiesStart; i <= Math.min(ladiesStart + 3, totalSeats); i++) {
        if (!bookedSet.has(i)) ladiesSet.add(i);
    }

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (c === 2) {
                // Aisle
                seats.push({ type: 'gap', label: '', seatNum: null });
            } else {
                if (seatNum > totalSeats) {
                    seats.push({ type: 'gap', label: '', seatNum: null });
                } else {
                    const num = seatNum;
                    let type = 'available';
                    if (bookedSet.has(num)) type = 'booked';
                    else if (ladiesSet.has(num)) type = 'ladies';
                    seats.push({ type, label: `${num}`, seatNum: num });
                    seatNum++;
                }
            }
        }
    }
    return seats;
}

// Find routes between two stops
function findRoutesBetweenStops(fromId, toId) {
    return ROUTES.filter(route => {
        const fromIdx = route.stops.indexOf(fromId);
        const toIdx = route.stops.indexOf(toId);
        return fromIdx !== -1 && toIdx !== -1 && fromIdx < toIdx;
    });
}
