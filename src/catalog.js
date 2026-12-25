const photo = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=82`;

export const occasions = [
  ["Weddings", "Wedding", "photo-1519741497674-611481863552", ["Traditional Wedding", "Destination Wedding", "Engagement", "Reception", "Haldi Ceremony", "Mehendi Ceremony", "Sangeet Ceremony"]],
  ["Engagements", "Engagement", "photo-1523438885200-e635ba2c371e", ["Ring Ceremony", "Family Celebration", "Engagement Party"]],
  ["Birthdays", "Birthday", "photo-1464349153735-7db50ed83c84", ["Children’s Birthday", "Milestone Birthday", "Adult Birthday"]],
  ["Anniversaries", "Anniversary", "photo-1511795409834-ef04bbd61622", ["Wedding Anniversary", "Silver Anniversary", "Golden Anniversary"]],
  ["Baby Showers", "Baby Shower", "photo-1532712938310-34cb3982ef74", ["Traditional Baby Shower", "Gender Reveal", "Baby Celebration"]],
  ["Naming Ceremonies", "Naming Ceremony", "photo-1519689680058-324335c77eba", ["Traditional Naming", "Family Ceremony"]],
  ["Housewarming", "Housewarming", "photo-1600210492486-724fe5c67fb0", ["Griha Pravesh", "Home Celebration"]],
  ["Corporate Events", "Corporate Event", "photo-1505373877841-8d25f7d46678", ["Conference", "Team Celebration", "Awards Night", "Annual Meeting"]],
  ["College Events", "College Event", "photo-1492684223066-81342ee5ff30", ["College Fest", "Freshers Party", "Farewell", "Cultural Fest"]],
  ["Brand Launches", "Event Branding", "photo-1540575467063-178a50c2df87", ["Brand Launch", "Product Launch", "New Business Opening", "Shop / Showroom Opening", "Salon / Parlour Opening", "Promotional Events", "Corporate Branding Events", "Brand Awareness Campaigns", "Influencer & Marketing Events", "Store Anniversary Celebrations"]],
  ["Cultural Celebrations", "Cultural Celebration", "photo-1533174072545-7a4b6ad7a6c3", ["Festival", "Dance Celebration", "Traditional Ceremony"]]
].map(([label, type, image, subtypes]) => ({ label, type, image: photo(image), subtypes }));

export const services = [
  ["Decorators", "photo-1464366400600-7168b8af9bc3", ["Wedding Décor", "Floral Styling", "Stage Decoration", "Birthday Décor", "Corporate Décor"]],
  ["Photography", "photo-1537633552985-df8429e8048b", ["Wedding Photography", "Candid Wedding Shoot", "Traditional Wedding Shoot", "Pre-Wedding Shoot", "Post-Wedding Shoot", "Maternity Shoot", "Newborn Photography", "Baby Shower Shoot", "Birthday Celebration Shoot", "Housewarming Shoot", "Fashion Shoots", "Corporate Shoots", "Event Photography", "Special Shoots"]],
  ["Venues", "photo-1519167758481-83f550bb49b3", ["Wedding Venue", "Banquet Hall", "Outdoor Venue", "Conference Venue"]],
  ["Catering", "photo-1555244162-803834f70033", ["Wedding Catering", "Buffet Catering", "Corporate Catering", "Private Dining"]],
  ["Makeup Artists", "photo-1487412720507-e7ab37603c6f", ["Bridal Makeup", "Party Makeup", "Hair Styling", "Beauty Services"]],
  ["DJ & Sound", "photo-1493225457124-a3eb161ffa5f", ["Wedding DJ", "Live Sound", "Audio Systems", "Party DJ"]],
  ["Lighting", "photo-1506157786151-b8491531f063", ["Stage Lighting", "Architectural Lighting", "Festival Lighting"]],
  ["Entertainment", "photo-1504609813442-a8924e83f76e", ["Live Music", "Dance Performances", "Emcee", "Cultural Performances"]],
  ["Invitations", "photo-1513201099705-a9746e1e201f", ["Printed Invitations", "Digital Invitations", "Wedding Stationery"]],
  ["Mehendi", "photo-1605000797499-95a51c5269ae", ["Bridal Mehendi", "Guest Mehendi", "Festival Mehendi"]],
  ["Event Branding", "photo-1540575467063-178a50c2df87", ["Brand Launch", "Product Launch", "Promotional Events", "Digital Marketing", "Store Branding"]]
].map(([name, image, subcategories]) => ({ name, image: photo(image), subcategories }));

export const themes = ["Traditional", "Royal", "Floral", "Luxury", "Minimalistic", "Outdoor", "Custom"];
export const cityAreas = {
  Hyderabad: ["Jubilee Hills", "Madhapur", "Kukatpally", "Gachibowli", "Kondapur", "Banjara Hills", "Secunderabad"],
  Bengaluru: ["Indiranagar", "Whitefield", "Jayanagar", "Koramangala"],
  Mumbai: ["Bandra", "Andheri", "Powai", "Colaba"],
  Chennai: ["Adyar", "Anna Nagar", "T Nagar", "ECR"],
  Delhi: ["Connaught Place", "Dwarka", "Saket", "South Delhi"]
};
