package com.smarttour.service;

import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

import org.springframework.stereotype.Service;

/**
 * Advanced AI Chatbot Service for Smart Tour Sri Lanka
 * Features: Destination knowledge, distances, pricing, travel tips
 */
@Service
public class ChatbotService {

    // ═══════════════════════════════════════════════════════════════
    // DESTINATION KNOWLEDGE BASE
    // ═══════════════════════════════════════════════════════════════

    private static final Map<String, DestinationInfo> DESTINATIONS = new HashMap<>();

    static {
        // SIGIRIYA
        DESTINATIONS.put("sigiriya", new DestinationInfo(
            "Sigiriya (Lion Rock)",
            "Sigiriya is a UNESCO World Heritage Site and one of Sri Lanka's most iconic landmarks. " +
            "This ancient rock fortress rises 200 meters above the surrounding jungle and features " +
            "the remains of a 5th-century royal palace built by King Kashyapa. Highlights include:\n\n" +
            "• The famous Sigiriya Frescoes (Cloud Maidens)\n" +
            "• The Mirror Wall with ancient graffiti\n" +
            "• The Lion's Paw entrance\n" +
            "• Stunning 360° views from the summit\n" +
            "• Beautiful water gardens at the base\n\n" +
            "Best time to visit: Early morning (7 AM) to avoid heat and crowds. " +
            "Allow 3-4 hours for the climb and exploration.",
            "Central Province",
            "LKR 5,200 (foreigners) / LKR 100 (locals)",
            Arrays.asList("Dambulla Cave Temple (17 km)", "Minneriya National Park (25 km)", "Polonnaruwa (60 km)")
        ));

        // KANDY
        DESTINATIONS.put("kandy", new DestinationInfo(
            "Kandy - Cultural Capital",
            "Kandy is Sri Lanka's cultural heart and home to the sacred Temple of the Tooth Relic (Sri Dalada Maligawa). " +
            "This UNESCO World Heritage city sits in the hills surrounded by tea plantations. Must-see attractions:\n\n" +
            "• Temple of the Tooth Relic - Houses Buddha's sacred tooth\n" +
            "• Kandy Lake - Beautiful artificial lake in the city center\n" +
            "• Royal Botanical Gardens (Peradeniya) - 147 acres of diverse flora\n" +
            "• Traditional Kandyan Dance performances (evening)\n" +
            "• Bahirawakanda Buddha Statue\n\n" +
            "The famous Esala Perahera festival (July/August) features elephants, dancers, and drummers.",
            "Central Province",
            "Temple: LKR 2,000 (foreigners) | Botanical Gardens: LKR 2,000",
            Arrays.asList("Nuwara Eliya (80 km)", "Sigiriya (90 km)", "Pinnawala Elephant Orphanage (40 km)")
        ));

        // GALLE
        DESTINATIONS.put("galle", new DestinationInfo(
            "Galle Fort - Colonial Heritage",
            "Galle Fort is a UNESCO World Heritage Site and the best-preserved sea fortress in South Asia, " +
            "built by the Portuguese in 1588 and fortified by the Dutch. Walking through its cobblestone streets " +
            "feels like stepping back in time. Highlights:\n\n" +
            "• Dutch Reformed Church (1755)\n" +
            "• Galle Lighthouse - Oldest lighthouse in Sri Lanka\n" +
            "• National Maritime Museum\n" +
            "• Boutique shops, cafes, and art galleries\n" +
            "• Stunning sunset views from the ramparts\n" +
            "• Flag Rock - Perfect for photography\n\n" +
            "Best explored on foot. Allow 3-4 hours to wander the fort.",
            "Southern Province",
            "Free to enter (museums have separate fees)",
            Arrays.asList("Unawatuna Beach (6 km)", "Mirissa (40 km)", "Hikkaduwa (20 km)")
        ));

        // ELLA
        DESTINATIONS.put("ella", new DestinationInfo(
            "Ella - Hill Country Paradise",
            "Ella is a charming mountain village in Sri Lanka's hill country, famous for its breathtaking " +
            "views, hiking trails, and the iconic train journey. A must-visit for nature lovers:\n\n" +
            "• Nine Arches Bridge - Iconic colonial-era railway bridge\n" +
            "• Little Adam's Peak - Easy 45-minute hike with panoramic views\n" +
            "• Ella Rock - Challenging 3-hour hike with stunning vistas\n" +
            "• Ravana Falls - 25-meter waterfall on the Ella-Wellawaya road\n" +
            "• Demodara Loop - Famous railway engineering marvel\n\n" +
            "The train journey from Kandy to Ella (6-7 hours) is one of the world's most scenic rail rides.",
            "Uva Province",
            "Free (hiking trails) | Train: LKR 600-1,500 depending on class",
            Arrays.asList("Nuwara Eliya (60 km)", "Yala National Park (100 km)", "Bandarawela (12 km)")
        ));

        // NUWARA ELIYA
        DESTINATIONS.put("nuwara eliya", new DestinationInfo(
            "Nuwara Eliya - Little England",
            "Nuwara Eliya, known as 'Little England', is Sri Lanka's highest town at 1,868m elevation. " +
            "Its cool climate, colonial architecture, and tea plantations create a unique atmosphere:\n\n" +
            "• Tea Factory Tours - Visit working tea estates (Pedro, Mackwoods)\n" +
            "• Gregory Lake - Boating and lakeside walks\n" +
            "• Horton Plains National Park - World's End cliff & Baker's Falls\n" +
            "• Victoria Park - Beautiful gardens in town center\n" +
            "• Hakgala Botanical Gardens - High-altitude gardens\n" +
            "• Seetha Amman Temple - Ancient Ramayana site\n\n" +
            "Average temperature: 16°C. Pack warm clothes!",
            "Central Province",
            "Horton Plains: LKR 3,540 (foreigners) | Tea Factory: ~LKR 500",
            Arrays.asList("Ella (60 km)", "Kandy (80 km)", "Adam's Peak (35 km)")
        ));

        // YALA
        DESTINATIONS.put("yala", new DestinationInfo(
            "Yala National Park - Wildlife Safari",
            "Yala National Park is Sri Lanka's most visited wildlife park and has the highest leopard density " +
            "in the world! Covering 979 km², it's home to diverse wildlife:\n\n" +
            "• Sri Lankan Leopards (highest density globally!)\n" +
            "• Asian Elephants (300+ in the park)\n" +
            "• Sloth Bears\n" +
            "• Crocodiles and Water Buffaloes\n" +
            "• 215+ bird species including peacocks\n" +
            "• Wild Boar, Spotted Deer, Sambur\n\n" +
            "Best time: February to July (dry season)\n" +
            "Safari times: 6:00 AM - 6:00 PM\n" +
            "Note: Park closes in September for maintenance.",
            "Southern Province",
            "Entry: LKR 5,130 (foreigners) + Vehicle: ~LKR 4,000 | Half-day safari: ~LKR 8,000-15,000",
            Arrays.asList("Tissamaharama (20 km)", "Ella (100 km)", "Mirissa (110 km)")
        ));

        // JAFFNA
        DESTINATIONS.put("jaffna", new DestinationInfo(
            "Jaffna - Northern Heritage",
            "Jaffna is Sri Lanka's northern cultural capital with unique Tamil heritage, architecture, " +
            "and cuisine. A fascinating destination with rich history:\n\n" +
            "• Jaffna Fort - Dutch-built star-shaped fortress\n" +
            "• Nallur Kandaswamy Temple - Most important Hindu temple in Jaffna\n" +
            "• Jaffna Library - Rebuilt after civil war, stunning architecture\n" +
            "• Nagadeepa Island - Ancient Buddhist temple\n" +
            "• Casuarina Beach - Beautiful northern coastline\n" +
            "• Point Pedro - Northernmost point of Sri Lanka\n\n" +
            "Don't miss: Jaffna crab curry, palmyra toddy, and unique local sweets!",
            "Northern Province",
            "Most sites free | Nagadeepa boat: ~LKR 500",
            Arrays.asList("Elephant Pass (30 km)", "Mannar (150 km)", "Anuradhapura (200 km)")
        ));

        // MIRISSA
        DESTINATIONS.put("mirissa", new DestinationInfo(
            "Mirissa - Beach & Whale Watching",
            "Mirissa is a stunning crescent-shaped beach town on Sri Lanka's south coast, famous for " +
            "whale watching and beautiful beaches:\n\n" +
            "• Whale Watching - Blue whales, sperm whales (Nov-April)\n" +
            "• Parrot Rock - Iconic rock formation on the beach\n" +
            "• Secret Beach - Secluded cove for swimming\n" +
            "• Coconut Tree Hill - Instagram-famous viewpoint\n" +
            "• Night Markets - Fresh seafood and local crafts\n" +
            "• Surfing - Beginner-friendly waves\n\n" +
            "Best for whale watching: December to April\n" +
            "Best for beaches: November to April",
            "Southern Province",
            "Beach: Free | Whale watching tours: LKR 7,500-15,000",
            Arrays.asList("Galle (35 km)", "Weligama (5 km)", "Unawatuna (30 km)")
        ));

        // ANURADHAPURA
        DESTINATIONS.put("anuradhapura", new DestinationInfo(
            "Anuradhapura - Ancient Capital",
            "Anuradhapura was Sri Lanka's first ancient capital and one of the oldest continuously inhabited " +
            "cities in the world (founded 377 BC). UNESCO World Heritage Site:\n\n" +
            "• Sri Maha Bodhi - Sacred Bo Tree (oldest documented tree)\n" +
            "• Ruwanwelisaya Stupa - Magnificent white dagoba\n" +
            "• Jetavanaramaya - Once the 3rd largest structure in ancient world\n" +
            "• Abhayagiri Monastery - Ancient Buddhist monastery complex\n" +
            "• Isurumuniya - Famous 'Lovers' rock carving\n" +
            "• Twin Ponds (Kuttam Pokuna) - Ancient bathing pools\n\n" +
            "Best explored by bicycle (available for rent). Allow a full day.",
            "North Central Province",
            "Sacred Area ticket: LKR 3,850 (foreigners)",
            Arrays.asList("Mihintale (13 km)", "Polonnaruwa (100 km)", "Sigiriya (80 km)")
        ));

        // POLONNARUWA
        DESTINATIONS.put("polonnaruwa", new DestinationInfo(
            "Polonnaruwa - Medieval Capital",
            "Polonnaruwa was Sri Lanka's medieval capital (11th-13th century) and is a UNESCO World Heritage " +
            "Site with well-preserved ruins:\n\n" +
            "• Gal Vihara - Stunning rock-carved Buddha statues\n" +
            "• Royal Palace - King Parakramabahu's palace ruins\n" +
            "• Parakrama Samudra - Massive ancient reservoir\n" +
            "• Vatadage - Circular relic house\n" +
            "• Lankatilaka - Impressive brick temple\n" +
            "• Statue of King Parakramabahu\n\n" +
            "Best explored by bicycle in the morning. Allow 4-5 hours.",
            "North Central Province",
            "Entry: LKR 3,850 (foreigners) | Bicycle rental: ~LKR 500/day",
            Arrays.asList("Sigiriya (60 km)", "Minneriya (25 km)", "Anuradhapura (100 km)")
        ));

        // TRINCOMALEE
        DESTINATIONS.put("trincomalee", new DestinationInfo(
            "Trincomalee - East Coast Paradise",
            "Trincomalee (Trinco) is a natural harbor city on Sri Lanka's east coast with beautiful " +
            "beaches and rich history:\n\n" +
            "• Nilaveli Beach - Pristine white sand beach\n" +
            "• Pigeon Island - Snorkeling with reef sharks & turtles\n" +
            "• Koneswaram Temple - Cliff-top Hindu temple\n" +
            "• Fort Frederick - Dutch colonial fort\n" +
            "• Whale Watching - Blue whales (March-August)\n" +
            "• Hot Springs at Kanniya - 7 natural hot wells\n\n" +
            "Best time to visit: April to September (east coast dry season)",
            "Eastern Province",
            "Pigeon Island: LKR 2,500 (foreigners) | Boat: ~LKR 3,000",
            Arrays.asList("Nilaveli Beach (16 km)", "Sigiriya (110 km)", "Polonnaruwa (100 km)")
        ));

        // ADAM'S PEAK
        DESTINATIONS.put("adam's peak", new DestinationInfo(
            "Adam's Peak (Sri Pada) - Sacred Mountain",
            "Adam's Peak (2,243m) is Sri Lanka's most sacred mountain, revered by Buddhists, Hindus, " +
            "Muslims, and Christians. The summit features the 'Sacred Footprint':\n\n" +
            "• Sunrise Pilgrimage - Begin at 2 AM to reach summit by sunrise\n" +
            "• 5,000+ steps on the main trail from Nallathanniya\n" +
            "• Stunning sunrise views above the clouds\n" +
            "• Shadow of the peak at sunrise (triangular shadow)\n" +
            "• Tea shops and rest stops along the way\n\n" +
            "Season: December to May (illuminated path)\n" +
            "Difficulty: Moderate to challenging (5-7 hours round trip)\n" +
            "Tip: Wear warm clothes for the cold summit!",
            "Sabaragamuwa Province",
            "Free (donations welcome at temples)",
            Arrays.asList("Hatton (30 km)", "Nuwara Eliya (35 km)", "Kandy (75 km)")
        ));

        // BENTOTA
        DESTINATIONS.put("bentota", new DestinationInfo(
            "Bentota - Beach Resort Town",
            "Bentota is Sri Lanka's premier beach resort destination, offering a perfect mix of beaches, " +
            "water sports, and relaxation:\n\n" +
            "• Bentota Beach - Golden sand beach with calm waters\n" +
            "• Bentota River - Mangrove boat safaris\n" +
            "• Brief Garden - Geoffrey Bawa's famous garden\n" +
            "• Water Sports - Jet skiing, banana boats, parasailing\n" +
            "• Turtle Hatchery - Sea turtle conservation\n" +
            "• Ayurvedic Spas - Traditional wellness treatments\n\n" +
            "Best time: November to April (west coast dry season)",
            "Southern Province",
            "Beach: Free | Water sports: LKR 2,000-5,000 | Brief Garden: LKR 2,000",
            Arrays.asList("Colombo (65 km)", "Galle (55 km)", "Hikkaduwa (30 km)")
        ));

        // COLOMBO
        DESTINATIONS.put("colombo", new DestinationInfo(
            "Colombo - Commercial Capital",
            "Colombo is Sri Lanka's largest city and commercial capital, blending colonial architecture " +
            "with modern skyscrapers:\n\n" +
            "• Galle Face Green - Iconic oceanfront promenade\n" +
            "• Gangaramaya Temple - Famous Buddhist temple\n" +
            "• Pettah Market - Bustling bazaar district\n" +
            "• National Museum - Sri Lankan history and art\n" +
            "• Old Parliament Building\n" +
            "• Independence Square\n" +
            "• Floating Market at Pettah\n\n" +
            "Shopping: One Galle Face, Colombo City Centre, Odel\n" +
            "Don't miss: Street food at Galle Face, Colombo nightlife",
            "Western Province",
            "National Museum: LKR 1,000 (foreigners) | Most attractions free",
            Arrays.asList("Negombo (35 km)", "Kandy (115 km)", "Bentota (65 km)")
        ));
    }

    // ═══════════════════════════════════════════════════════════════
    // DISTANCE MATRIX (in kilometers)
    // ═══════════════════════════════════════════════════════════════

    private static final Map<String, Map<String, Integer>> DISTANCES = new HashMap<>();

    static {
        addDistance("colombo", "kandy", 115);
        addDistance("colombo", "galle", 125);
        addDistance("colombo", "jaffna", 395);
        addDistance("colombo", "trincomalee", 265);
        addDistance("colombo", "anuradhapura", 205);
        addDistance("colombo", "sigiriya", 170);
        addDistance("colombo", "ella", 220);
        addDistance("colombo", "nuwara eliya", 180);
        addDistance("colombo", "yala", 305);
        addDistance("colombo", "mirissa", 150);
        addDistance("colombo", "bentota", 65);
        addDistance("colombo", "negombo", 35);
        addDistance("colombo", "airport", 32);
        addDistance("colombo", "adam's peak", 150);
        addDistance("colombo", "polonnaruwa", 220);

        addDistance("kandy", "sigiriya", 90);
        addDistance("kandy", "ella", 140);
        addDistance("kandy", "nuwara eliya", 80);
        addDistance("kandy", "anuradhapura", 135);
        addDistance("kandy", "polonnaruwa", 140);
        addDistance("kandy", "jaffna", 300);
        addDistance("kandy", "trincomalee", 195);
        addDistance("kandy", "adam's peak", 75);
        addDistance("kandy", "galle", 225);

        addDistance("galle", "mirissa", 40);
        addDistance("galle", "ella", 175);
        addDistance("galle", "yala", 190);
        addDistance("galle", "bentota", 55);
        addDistance("galle", "unawatuna", 6);
        addDistance("galle", "hikkaduwa", 20);

        addDistance("ella", "yala", 100);
        addDistance("ella", "nuwara eliya", 60);
        addDistance("ella", "sigiriya", 175);
        addDistance("ella", "mirissa", 135);
        addDistance("ella", "trincomalee", 230);

        addDistance("sigiriya", "polonnaruwa", 60);
        addDistance("sigiriya", "anuradhapura", 80);
        addDistance("sigiriya", "dambulla", 17);
        addDistance("sigiriya", "minneriya", 25);
        addDistance("sigiriya", "trincomalee", 110);

        addDistance("jaffna", "anuradhapura", 200);
        addDistance("jaffna", "trincomalee", 220);
        addDistance("jaffna", "kandy", 300);
        addDistance("jaffna", "point pedro", 25);

        addDistance("anuradhapura", "polonnaruwa", 100);
        addDistance("anuradhapura", "mihintale", 13);
        addDistance("anuradhapura", "trincomalee", 135);

        addDistance("trincomalee", "nilaveli", 16);
        addDistance("trincomalee", "polonnaruwa", 100);
        addDistance("trincomalee", "batticaloa", 115);

        addDistance("nuwara eliya", "adam's peak", 35);
        addDistance("nuwara eliya", "horton plains", 30);

        addDistance("yala", "tissamaharama", 20);
        addDistance("yala", "kataragama", 32);

        addDistance("mirissa", "weligama", 5);
        addDistance("mirissa", "matara", 15);
    }

    private static void addDistance(String from, String to, int km) {
        DISTANCES.computeIfAbsent(from, k -> new HashMap<>()).put(to, km);
        DISTANCES.computeIfAbsent(to, k -> new HashMap<>()).put(from, km);
    }

    // ═══════════════════════════════════════════════════════════════
    // PRICING INFORMATION
    // ═══════════════════════════════════════════════════════════════

    private static final Map<String, String> PRICING = new HashMap<>();

    static {
        PRICING.put("budget_per_day", "LKR 8,000 - 15,000 per person (budget hotels, local transport, meals)");
        PRICING.put("mid_range_per_day", "LKR 20,000 - 40,000 per person (3-star hotels, private transport)");
        PRICING.put("luxury_per_day", "LKR 50,000 - 100,000+ per person (5-star resorts, luxury experiences)");

        PRICING.put("private_car_day", "LKR 12,000 - 18,000 per day (with driver, fuel included)");
        PRICING.put("train_first_class", "LKR 1,000 - 1,500 (observation deck: LKR 1,500+)");
        PRICING.put("train_second_class", "LKR 400 - 600");
        PRICING.put("train_third_class", "LKR 100 - 200");
        PRICING.put("bus_express", "LKR 500 - 1,500 (inter-city)");
        PRICING.put("tuk_tuk", "LKR 60-80 per km (negotiate!)");

        PRICING.put("budget_hotel", "LKR 3,000 - 8,000 per night (guesthouses, hostels)");
        PRICING.put("mid_hotel", "LKR 10,000 - 25,000 per night (3-4 star hotels)");
        PRICING.put("luxury_hotel", "LKR 35,000 - 150,000+ per night (5-star resorts)");

        PRICING.put("local_meal", "LKR 500 - 1,500 (rice & curry, kottu)");
        PRICING.put("restaurant_meal", "LKR 2,000 - 5,000 (tourist restaurants)");
        PRICING.put("fine_dining", "LKR 5,000 - 15,000+ (luxury restaurants)");

        PRICING.put("safari_yala", "LKR 8,000 - 15,000 (half-day jeep safari)");
        PRICING.put("whale_watching", "LKR 7,500 - 15,000 (boat tour)");
        PRICING.put("guide_fee", "LKR 3,000 - 10,000 per day (depending on language/expertise)");

        PRICING.put("3_day_tour", "LKR 65,000 - 120,000 per person (guided tour, mid-range)");
        PRICING.put("5_day_tour", "LKR 95,000 - 180,000 per person (guided tour, mid-range)");
        PRICING.put("7_day_tour", "LKR 140,000 - 280,000 per person (guided tour, mid-range)");
        PRICING.put("10_day_tour", "LKR 200,000 - 400,000 per person (comprehensive tour)");
    }

    // ═══════════════════════════════════════════════════════════════
    // TRAVEL TIPS
    // ═══════════════════════════════════════════════════════════════

    private static final List<String> TRAVEL_TIPS = Arrays.asList(
        "Best time to visit Sri Lanka: December to March (west/south coast) or April to September (east coast).",
        "Carry small change for temple donations and tuk-tuk rides.",
        "Dress modestly when visiting temples - cover shoulders and knees, remove footwear.",
        "Negotiate tuk-tuk prices before getting in, or use PickMe/Uber apps.",
        "The scenic train from Kandy to Ella is a must - book first class in advance!",
        "Stay hydrated and use sunscreen - Sri Lanka is tropical!",
        "Try local food: rice & curry, kottu roti, hoppers, string hoppers, and fresh seafood.",
        "Book whale watching tours in Mirissa between December and April for best sightings.",
        "For Sigiriya, start early (7 AM) to avoid the midday heat and crowds.",
        "Sri Lankan SIM cards (Dialog/Mobitel) with data are affordable and available at the airport.",
        "Carry mosquito repellent, especially for safari areas and evening outings."
    );

    // ═══════════════════════════════════════════════════════════════
    // MAIN REPLY METHOD
    // ═══════════════════════════════════════════════════════════════

    public Map<String, String> reply(String userMessage) {
        String msg = userMessage.toLowerCase().trim();
        String answer;

        // Check for distance queries first
        answer = checkDistanceQuery(msg);
        if (answer != null) {
            return Map.of("userMessage", userMessage, "botReply", answer);
        }

        // Check for destination information
        answer = checkDestinationQuery(msg);
        if (answer != null) {
            return Map.of("userMessage", userMessage, "botReply", answer);
        }

        // Check for pricing queries
        answer = checkPricingQuery(msg);
        if (answer != null) {
            return Map.of("userMessage", userMessage, "botReply", answer);
        }

        // Check for travel tips
        answer = checkTravelTips(msg);
        if (answer != null) {
            return Map.of("userMessage", userMessage, "botReply", answer);
        }

        // Check for general queries
        answer = checkGeneralQueries(msg);
        if (answer != null) {
            return Map.of("userMessage", userMessage, "botReply", answer);
        }

        // Default response
        answer = "Welcome to SmartTour Sri Lanka! 🌴 I'm your AI travel assistant. I can help you with:\n\n" +
                 "📍 **Destinations** - Ask about any place (Sigiriya, Kandy, Galle, Ella, etc.)\n" +
                 "🚗 **Distances** - \"How far from Colombo to Jaffna?\"\n" +
                 "💰 **Pricing** - Tour costs, hotels, transport, entrance fees\n" +
                 "📦 **Tour Packages** - Our curated multi-day experiences\n" +
                 "🧭 **Travel Tips** - Best times to visit, what to wear, food recommendations\n\n" +
                 "What would you like to know about Sri Lanka?";

        return Map.of("userMessage", userMessage, "botReply", answer);
    }

    // ═══════════════════════════════════════════════════════════════
    // DISTANCE QUERY HANDLER
    // ═══════════════════════════════════════════════════════════════

    private String checkDistanceQuery(String msg) {
        // Pattern matching for distance queries
        if (msg.contains("how far") || msg.contains("distance") || msg.contains("km") ||
            msg.contains("kilometer") || msg.contains("how long") || (msg.contains("from") && msg.contains("to"))) {

            String from = null;
            String to = null;

            // Extract locations from the message
            for (String location : DISTANCES.keySet()) {
                if (msg.contains(location)) {
                    if (from == null) {
                        from = location;
                    } else if (!location.equals(from)) {
                        to = location;
                        break;
                    }
                }
            }

            // Also check for common aliases
            if (from == null || to == null) {
                Map<String, String> aliases = new HashMap<>();
                aliases.put("colombo", "colombo");
                aliases.put("kandy", "kandy");
                aliases.put("galle", "galle");
                aliases.put("jaffna", "jaffna");
                aliases.put("ella", "ella");
                aliases.put("sigiriya", "sigiriya");
                aliases.put("lion rock", "sigiriya");
                aliases.put("nuwara eliya", "nuwara eliya");
                aliases.put("nuwaraeliya", "nuwara eliya");
                aliases.put("little england", "nuwara eliya");
                aliases.put("yala", "yala");
                aliases.put("mirissa", "mirissa");
                aliases.put("trincomalee", "trincomalee");
                aliases.put("trinco", "trincomalee");
                aliases.put("anuradhapura", "anuradhapura");
                aliases.put("polonnaruwa", "polonnaruwa");
                aliases.put("bentota", "bentota");
                aliases.put("adam's peak", "adam's peak");
                aliases.put("adams peak", "adam's peak");
                aliases.put("sri pada", "adam's peak");
                aliases.put("airport", "airport");
                aliases.put("bandaranaike", "airport");
                aliases.put("katunayake", "airport");

                for (Map.Entry<String, String> alias : aliases.entrySet()) {
                    if (msg.contains(alias.getKey())) {
                        String normalized = alias.getValue();
                        if (from == null) {
                            from = normalized;
                        } else if (!normalized.equals(from) && to == null) {
                            to = normalized;
                        }
                    }
                }
            }

            if (from != null && to != null) {
                Integer distance = getDistance(from, to);
                if (distance != null) {
                    String travelInfo = getTravelTimeInfo(distance);
                    String capitalFrom = capitalize(from);
                    String capitalTo = capitalize(to);

                    return String.format(
                        "📍 **%s to %s**\n\n" +
                        "🛣️ Distance: **%d km**\n\n" +
                        "%s\n\n" +
                        "💡 Tip: %s",
                        capitalFrom, capitalTo, distance, travelInfo, getRouteTip(from, to)
                    );
                }
            }

            // If we couldn't find both locations
            if (from != null || to != null) {
                return "I found " + capitalize(from != null ? from : to) + ", but I need both the starting point and destination. " +
                       "For example: \"How far is Colombo to Kandy?\" or \"Distance from Jaffna to Galle\"";
            }
        }

        return null;
    }

    private Integer getDistance(String from, String to) {
        if (DISTANCES.containsKey(from) && DISTANCES.get(from).containsKey(to)) {
            return DISTANCES.get(from).get(to);
        }
        return null;
    }

    private String getTravelTimeInfo(int km) {
        int carHours = (int) Math.ceil(km / 50.0); // Average 50km/h with traffic
        int busHours = (int) Math.ceil(km / 35.0); // Buses are slower

        StringBuilder sb = new StringBuilder();
        sb.append("⏱️ **Estimated Travel Time:**\n");
        sb.append("• By car/taxi: ~").append(carHours).append(carHours == 1 ? " hour" : " hours").append("\n");
        sb.append("• By bus: ~").append(busHours).append(busHours == 1 ? " hour" : " hours").append("\n");

        if (km > 100) {
            sb.append("• Consider breaking the journey with stops along the way!");
        }

        return sb.toString();
    }

    private String getRouteTip(String from, String to) {
        // Scenic route tips
        if ((from.equals("kandy") && to.equals("ella")) || (from.equals("ella") && to.equals("kandy"))) {
            return "Take the scenic train ride! One of the world's most beautiful railway journeys (6-7 hours).";
        }
        if ((from.equals("colombo") && to.equals("galle")) || (from.equals("galle") && to.equals("colombo"))) {
            return "The coastal highway is faster (1.5 hrs), but the old Galle Road offers beautiful ocean views.";
        }
        if ((from.equals("colombo") && to.equals("kandy")) || (from.equals("kandy") && to.equals("colombo"))) {
            return "Take the expressway for speed, or the old A1 road through Kadugannawa for scenic mountain views.";
        }
        if (from.contains("sigiriya") || to.contains("sigiriya")) {
            return "Visit Sigiriya early morning (7 AM) to avoid the heat and crowds.";
        }
        return "Book a private car with driver for comfort and flexibility on longer routes.";
    }

    // ═══════════════════════════════════════════════════════════════
    // DESTINATION QUERY HANDLER
    // ═══════════════════════════════════════════════════════════════

    private String checkDestinationQuery(String msg) {
        // Check for specific destination queries
        for (Map.Entry<String, DestinationInfo> entry : DESTINATIONS.entrySet()) {
            String key = entry.getKey();
            if (msg.contains(key) ||
                (key.equals("sigiriya") && (msg.contains("lion rock") || msg.contains("rock fortress"))) ||
                (key.equals("nuwara eliya") && msg.contains("little england")) ||
                (key.equals("adam's peak") && (msg.contains("sri pada") || msg.contains("adams peak")))) {

                DestinationInfo info = entry.getValue();

                // Short info for general mention
                if (msg.contains("tell me about") || msg.contains("what is") || msg.contains("about") ||
                    msg.contains("information") || msg.contains("info") || msg.contains("details") ||
                    msg.contains("visit") || msg.contains("see") || msg.contains("things to do")) {

                    return String.format(
                        "🏝️ **%s**\n\n%s\n\n" +
                        "📍 **Location:** %s\n" +
                        "💰 **Entry Fee:** %s\n\n" +
                        "🔗 **Nearby Attractions:**\n%s",
                        info.name, info.description, info.region, info.entryFee,
                        info.nearby.stream().map(n -> "• " + n).reduce((a, b) -> a + "\n" + b).orElse("")
                    );
                }

                // If just mentioned, give a shorter response
                return String.format(
                    "🏝️ **%s** is a fantastic destination in %s!\n\n" +
                    "%s\n\n" +
                    "💰 Entry: %s\n\n" +
                    "Would you like more details, nearby attractions, or help planning a trip there?",
                    info.name, info.region,
                    info.description.substring(0, Math.min(300, info.description.indexOf("\n\n") > 0 ? info.description.indexOf("\n\n") : 300)) + "...",
                    info.entryFee
                );
            }
        }

        // Check for general destination queries
        if (msg.contains("destination") || msg.contains("places to visit") || msg.contains("where should i go") ||
            msg.contains("recommend") || msg.contains("top places") || msg.contains("best places")) {
            return "🌴 **Top Destinations in Sri Lanka:**\n\n" +
                   "**Cultural Triangle:**\n" +
                   "• Sigiriya - Ancient rock fortress (UNESCO)\n" +
                   "• Kandy - Temple of the Tooth\n" +
                   "• Anuradhapura & Polonnaruwa - Ancient cities\n\n" +
                   "**Hill Country:**\n" +
                   "• Ella - Hiking & scenic train journey\n" +
                   "• Nuwara Eliya - Tea plantations\n" +
                   "• Adam's Peak - Sacred mountain trek\n\n" +
                   "**Beaches:**\n" +
                   "• Mirissa - Whale watching & beaches\n" +
                   "• Galle - Colonial fort & surf beaches\n" +
                   "• Trincomalee - East coast paradise\n\n" +
                   "**Wildlife:**\n" +
                   "• Yala - Leopard safaris\n" +
                   "• Minneriya - Elephant gathering\n\n" +
                   "Ask me about any destination for detailed information!";
        }

        return null;
    }

    // ═══════════════════════════════════════════════════════════════
    // PRICING QUERY HANDLER
    // ═══════════════════════════════════════════════════════════════

    private String checkPricingQuery(String msg) {
        if (msg.contains("price") || msg.contains("cost") || msg.contains("budget") ||
            msg.contains("how much") || msg.contains("expensive") || msg.contains("cheap") ||
            msg.contains("lkr") || msg.contains("money") || msg.contains("afford")) {

            // Tour package pricing
            if (msg.contains("tour") || msg.contains("package") || msg.contains("trip")) {
                return "💰 **Tour Package Pricing (per person):**\n\n" +
                       "**Short Trips:**\n" +
                       "• 3-day Cultural Tour: " + PRICING.get("3_day_tour") + "\n" +
                       "• 5-day Hill Country: " + PRICING.get("5_day_tour") + "\n\n" +
                       "**Extended Tours:**\n" +
                       "• 7-day Island Explorer: " + PRICING.get("7_day_tour") + "\n" +
                       "• 10-day Complete Sri Lanka: " + PRICING.get("10_day_tour") + "\n\n" +
                       "✨ Our packages include: Accommodation, transport, English-speaking driver, " +
                       "entrance fees, and breakfast.\n\n" +
                       "Would you like details about a specific package?";
            }

            // Transport pricing
            if (msg.contains("transport") || msg.contains("car") || msg.contains("train") ||
                msg.contains("bus") || msg.contains("tuk") || msg.contains("taxi") || msg.contains("travel")) {
                return "🚗 **Transport Costs in Sri Lanka:**\n\n" +
                       "**Private Car with Driver:**\n" +
                       "• " + PRICING.get("private_car_day") + "\n\n" +
                       "**Train Travel:**\n" +
                       "• First Class: " + PRICING.get("train_first_class") + "\n" +
                       "• Second Class: " + PRICING.get("train_second_class") + "\n" +
                       "• Third Class: " + PRICING.get("train_third_class") + "\n\n" +
                       "**Other Options:**\n" +
                       "• Express Bus: " + PRICING.get("bus_express") + "\n" +
                       "• Tuk-tuk: " + PRICING.get("tuk_tuk") + "\n\n" +
                       "💡 Tip: Private car with driver is the most comfortable way to explore!";
            }

            // Hotel pricing
            if (msg.contains("hotel") || msg.contains("stay") || msg.contains("accommodation") ||
                msg.contains("room") || msg.contains("sleep") || msg.contains("resort")) {
                return "🏨 **Accommodation Costs (per night):**\n\n" +
                       "**Budget:**\n" +
                       "• " + PRICING.get("budget_hotel") + "\n\n" +
                       "**Mid-Range:**\n" +
                       "• " + PRICING.get("mid_hotel") + "\n\n" +
                       "**Luxury:**\n" +
                       "• " + PRICING.get("luxury_hotel") + "\n\n" +
                       "💡 Prices vary by location - beach resorts and hill country are generally more expensive.";
            }

            // Food pricing
            if (msg.contains("food") || msg.contains("eat") || msg.contains("meal") ||
                msg.contains("restaurant") || msg.contains("dining")) {
                return "🍽️ **Food Costs in Sri Lanka:**\n\n" +
                       "**Local Food:**\n" +
                       "• " + PRICING.get("local_meal") + "\n\n" +
                       "**Tourist Restaurants:**\n" +
                       "• " + PRICING.get("restaurant_meal") + "\n\n" +
                       "**Fine Dining:**\n" +
                       "• " + PRICING.get("fine_dining") + "\n\n" +
                       "🌶️ Must-try: Rice & curry, kottu roti, hoppers, string hoppers, fresh seafood!";
            }

            // Safari & activities
            if (msg.contains("safari") || msg.contains("whale") || msg.contains("activity") ||
                msg.contains("activities") || msg.contains("experience")) {
                return "🦁 **Activity Costs:**\n\n" +
                       "**Wildlife:**\n" +
                       "• Yala Safari: " + PRICING.get("safari_yala") + "\n" +
                       "• Whale Watching (Mirissa): " + PRICING.get("whale_watching") + "\n\n" +
                       "**Tour Guide:**\n" +
                       "• " + PRICING.get("guide_fee") + "\n\n" +
                       "Check our packages for the best value - activities included!";
            }

            // General daily budget
            return "💰 **Daily Budget Guide (per person):**\n\n" +
                   "**Budget Traveler:**\n" +
                   "• " + PRICING.get("budget_per_day") + "\n\n" +
                   "**Mid-Range Comfort:**\n" +
                   "• " + PRICING.get("mid_range_per_day") + "\n\n" +
                   "**Luxury Experience:**\n" +
                   "• " + PRICING.get("luxury_per_day") + "\n\n" +
                   "This includes accommodation, meals, transport, and activities.\n\n" +
                   "Would you like specific pricing for hotels, transport, tours, or activities?";
        }

        return null;
    }

    // ═══════════════════════════════════════════════════════════════
    // TRAVEL TIPS HANDLER
    // ═══════════════════════════════════════════════════════════════

    private String checkTravelTips(String msg) {
        if (msg.contains("tip") || msg.contains("advice") || msg.contains("suggest") ||
            msg.contains("best time") || msg.contains("when to visit") || msg.contains("what to") ||
            msg.contains("should i") || msg.contains("recommend")) {

            // Best time to visit
            if (msg.contains("best time") || msg.contains("when to visit") || msg.contains("when should") ||
                msg.contains("weather") || msg.contains("season") || msg.contains("monsoon")) {
                return "🌤️ **Best Time to Visit Sri Lanka:**\n\n" +
                       "**West & South Coast (Colombo, Galle, Mirissa):**\n" +
                       "• Best: December to March\n" +
                       "• Monsoon: May to August\n\n" +
                       "**East Coast (Trincomalee, Arugam Bay):**\n" +
                       "• Best: April to September\n" +
                       "• Monsoon: October to January\n\n" +
                       "**Hill Country (Kandy, Ella, Nuwara Eliya):**\n" +
                       "• Best: January to April\n" +
                       "• Can visit year-round (cooler climate)\n\n" +
                       "**Cultural Triangle (Sigiriya, Anuradhapura):**\n" +
                       "• Best: Year-round (hot but dry)\n" +
                       "• Avoid: April-May (very hot)\n\n" +
                       "💡 Sri Lanka can be visited year-round - just choose the right region!";
            }

            // What to wear/pack
            if (msg.contains("wear") || msg.contains("pack") || msg.contains("bring") || msg.contains("clothes")) {
                return "🎒 **What to Pack for Sri Lanka:**\n\n" +
                       "**Clothing:**\n" +
                       "• Light, breathable clothes (tropical climate)\n" +
                       "• Modest dress for temples (cover shoulders/knees)\n" +
                       "• Warm layer for hill country (Ella, Nuwara Eliya)\n" +
                       "• Swimwear for beaches\n" +
                       "• Comfortable walking shoes\n\n" +
                       "**Essentials:**\n" +
                       "• Strong sunscreen (SPF 50+)\n" +
                       "• Mosquito repellent\n" +
                       "• Reusable water bottle\n" +
                       "• Power adapter (Type D/G sockets)\n" +
                       "• Rain jacket/umbrella\n\n" +
                       "💡 Tip: You can buy most things locally at reasonable prices!";
            }

            // General travel tips
            Random rand = new Random();
            String randomTip = TRAVEL_TIPS.get(rand.nextInt(TRAVEL_TIPS.size()));

            return "✨ **Travel Tips for Sri Lanka:**\n\n" +
                   "1. " + TRAVEL_TIPS.get(0) + "\n\n" +
                   "2. " + TRAVEL_TIPS.get(1) + "\n\n" +
                   "3. " + TRAVEL_TIPS.get(2) + "\n\n" +
                   "4. " + TRAVEL_TIPS.get(3) + "\n\n" +
                   "5. " + TRAVEL_TIPS.get(4) + "\n\n" +
                   "Would you like tips about a specific topic (weather, food, temples, transport)?";
        }

        return null;
    }

    // ═══════════════════════════════════════════════════════════════
    // GENERAL QUERIES HANDLER
    // ═══════════════════════════════════════════════════════════════

    private String checkGeneralQueries(String msg) {
        // Greetings
        if (msg.matches("^(hi|hello|hey|greetings|good morning|good afternoon|good evening).*")) {
            return "Hello! 👋 Welcome to SmartTour Sri Lanka!\n\n" +
                   "I'm your AI travel assistant, ready to help you explore the Pearl of the Indian Ocean. " +
                   "I can provide information about:\n\n" +
                   "🏝️ **Destinations** - Sigiriya, Kandy, Galle, Ella, and more\n" +
                   "🚗 **Distances** - Between any two cities\n" +
                   "💰 **Prices** - Tours, hotels, transport, activities\n" +
                   "📦 **Packages** - Our curated tour experiences\n" +
                   "🧭 **Tips** - Best times, what to pack, local customs\n\n" +
                   "What would you like to know about Sri Lanka?";
        }

        // Thank you
        if (msg.contains("thank") || msg.contains("thanks")) {
            return "You're welcome! 😊 Feel free to ask me anything else about your Sri Lanka trip. " +
                   "I'm here to help you plan an unforgettable journey!";
        }

        // Booking questions
        if (msg.contains("book") || msg.contains("reserve") || msg.contains("how to book")) {
            return "📋 **How to Book with SmartTour:**\n\n" +
                   "1. **Browse Packages** - Explore our curated tour packages above\n" +
                   "2. **Select Your Trip** - Click on any package for details\n" +
                   "3. **Choose Dates** - Pick your preferred travel dates\n" +
                   "4. **Select a Guide** - Browse our verified local guides\n" +
                   "5. **Confirm & Pay** - Secure online payment\n\n" +
                   "✨ Need a custom itinerary? Tell me your preferences and I'll suggest the perfect trip!";
        }

        // Guide questions
        if (msg.contains("guide") || msg.contains("tour guide") || msg.contains("driver")) {
            return "🧭 **Our Tour Guides:**\n\n" +
                   "We have 80+ verified local guides who:\n" +
                   "• Speak multiple languages (English, French, German, Chinese, etc.)\n" +
                   "• Specialize in different areas (Wildlife, History, Adventure, Luxury)\n" +
                   "• Have 5+ years of experience\n" +
                   "• Are licensed by the Sri Lanka Tourism Development Authority\n\n" +
                   "💰 Guide fees: " + PRICING.get("guide_fee") + "\n\n" +
                   "Browse our guide section to find your perfect match!";
        }

        // Package questions
        if (msg.contains("package") || msg.contains("tour") || msg.contains("itinerary")) {
            return "📦 **Popular Tour Packages:**\n\n" +
                   "🏛️ **Sigiriya Heritage Trail** (3 days)\n" +
                   "Sigiriya → Dambulla → Minneriya Safari\n" +
                   "From LKR 75,000\n\n" +
                   "🏖️ **Golden Coast Escape** (4 days)\n" +
                   "Bentota → Mirissa → Galle Fort\n" +
                   "From LKR 82,000\n\n" +
                   "🚂 **Hill Country Rail Journey** (5 days)\n" +
                   "Kandy → Nuwara Eliya → Ella (scenic train!)\n" +
                   "From LKR 94,000\n\n" +
                   "🦁 **Wildlife & Nature Safari** (4 days)\n" +
                   "Wilpattu → Yala → Udawalawe\n" +
                   "From LKR 99,000\n\n" +
                   "Browse all packages above or tell me your interests for personalized suggestions!";
        }

        // Safety questions
        if (msg.contains("safe") || msg.contains("security") || msg.contains("danger")) {
            return "✅ **Safety in Sri Lanka:**\n\n" +
                   "Sri Lanka is generally very safe for tourists! Here are some tips:\n\n" +
                   "• **Crime** - Low crime rates, but watch for petty theft in tourist areas\n" +
                   "• **Health** - Drink bottled water, use mosquito repellent\n" +
                   "• **Traffic** - Be careful crossing roads; traffic can be chaotic\n" +
                   "• **Wildlife** - Keep distance from elephants; follow safari guide rules\n" +
                   "• **Ocean** - Swim at lifeguarded beaches; currents can be strong\n" +
                   "• **Sun** - Use strong sunscreen; tropical sun is intense!\n\n" +
                   "📞 Emergency numbers: Police 119, Ambulance 110, Tourist Police 1912";
        }

        // Visa questions
        if (msg.contains("visa") || msg.contains("entry") || msg.contains("passport")) {
            return "📋 **Visa Information for Sri Lanka:**\n\n" +
                   "**Electronic Travel Authorization (ETA):**\n" +
                   "• Most nationalities need an ETA before arrival\n" +
                   "• Apply online at: eta.gov.lk\n" +
                   "• Cost: ~USD 50 (30-day tourist visa)\n" +
                   "• Processing: Usually instant to 24 hours\n\n" +
                   "**Requirements:**\n" +
                   "• Passport valid for 6+ months\n" +
                   "• Return/onward ticket\n" +
                   "• Proof of accommodation\n" +
                   "• Sufficient funds\n\n" +
                   "💡 Check your country's specific requirements before applying!";
        }

        // Currency questions
        if (msg.contains("currency") || msg.contains("money") || msg.contains("exchange") ||
            msg.contains("rupee") || msg.contains("lkr") || msg.contains("dollar")) {
            return "💱 **Currency & Money in Sri Lanka:**\n\n" +
                   "**Currency:** Sri Lankan Rupee (LKR)\n" +
                   "• 1 USD ≈ LKR 320-330 (rates fluctuate)\n" +
                   "• 1 EUR ≈ LKR 350-360\n\n" +
                   "**Tips:**\n" +
                   "• Exchange at banks or authorized dealers (better rates than hotels)\n" +
                   "• ATMs widely available (Visa/Mastercard accepted)\n" +
                   "• Carry small notes for tuk-tuks and tips\n" +
                   "• Credit cards accepted at hotels/restaurants in tourist areas\n" +
                   "• Always keep some cash for local shops and temples\n\n" +
                   "💡 Tip: The airport exchange rates are usually fair for small amounts!";
        }

        return null;
    }

    // ═══════════════════════════════════════════════════════════════
    // UTILITY METHODS
    // ═══════════════════════════════════════════════════════════════

    private String capitalize(String str) {
        if (str == null || str.isEmpty()) return str;
        if (str.equals("adam's peak")) return "Adam's Peak";
        if (str.equals("nuwara eliya")) return "Nuwara Eliya";
        return str.substring(0, 1).toUpperCase() + str.substring(1);
    }

    // ═══════════════════════════════════════════════════════════════
    // DESTINATION INFO CLASS
    // ═══════════════════════════════════════════════════════════════

    private static class DestinationInfo {
        String name;
        String description;
        String region;
        String entryFee;
        List<String> nearby;

        DestinationInfo(String name, String description, String region, String entryFee, List<String> nearby) {
            this.name = name;
            this.description = description;
            this.region = region;
            this.entryFee = entryFee;
            this.nearby = nearby;
        }
    }
}
