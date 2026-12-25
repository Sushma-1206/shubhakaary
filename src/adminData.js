export const adminSections = [
  ["dashboard", "Dashboard", "Overview of platform activity and operations."],
  ["customers", "Customer Management", "Customer profiles, booking activity and support history."],
  ["vendors", "Vendor Management", "Manage vendor profiles, services and featured listings."],
  ["managers", "Event Manager Management", "Track event managers and their assigned events."],
  ["verification", "Vendor Verification", "Review vendor applications and record decisions."],
  ["categories", "Service Categories", "Maintain service categories and specialisations."],
  ["bookings", "Booking Management", "Review bookings and update their status."],
  ["urgent", "Urgent Service Requests", "Coordinate urgent requests and vendor assignments."],
  ["events", "Event Management", "Track upcoming and completed events."],
  ["finance", "Payments & Revenue", "Review booking value, payouts, expenses and revenue."],
  ["commissions", "Commission Management", "Review platform commissions on bookings."],
  ["reviews", "Reviews & Ratings", "Review customer feedback and responses."],
  ["marketing", "Marketing & Promotions", "Maintain banners, offers, coupons and announcements."],
  ["assistant", "AI & WhatsApp Assistant", "Review assistant activity and conversations."],
  ["analytics", "Analytics & Reports", "Explore activity and export financial reports."],
  ["support", "Complaints & Support", "Track customer and vendor support cases."],
  ["notifications", "Notifications", "Review platform notices and updates."],
  ["team", "Team Roles & Permissions", "View the responsibilities of the six team roles."],
  ["settings", "Settings", "Manage workspace preferences and website details."]
];

const dateAt = (monthOffset, day = 12) => {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() + monthOffset, day);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
const names = ["Aarav", "Meera", "Ananya", "Vihaan", "Diya", "Kabir", "Ishaan", "Riya", "Neha", "Arjun", "Sana", "Kavya"];
const areas = ["Jubilee Hills", "Madhapur", "Gachibowli", "Kondapur", "Banjara Hills", "Kukatpally"];
const categoryNames = ["Photography", "Catering", "Decoration", "Makeup", "DJ & Sound", "Venues", "Event Branding", "Entertainment", "Lighting", "Invitations", "Mehendi"];
const specialties = ["Candid Wedding Shoot", "Wedding Catering", "Floral Styling", "Bridal Makeup", "Live Sound", "Outdoor Venue", "Brand Launch", "Dance Performances", "Stage Lighting", "Digital Invitations", "Bridal Mehendi"];
export const money = value => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value) || 0);

export function createAdminData() {
  const customers = Array.from({ length: 250 }, (_, i) => ({
    id: `CUS-${String(i + 1).padStart(4, "0")}`, name: `${names[i % names.length]} ${["Rao", "Sharma", "Reddy", "Patel", "Singh"][Math.floor(i / names.length) % 5]}`,
    email: `customer${i + 1}@example.com`, phone: `Sample contact ${i + 1}`, location: areas[i % areas.length],
    registered: dateAt(-(i % 12), 2 + i % 25), status: "Active", complaints: i % 19 === 0 ? "Support enquiry" : "None"
  }));
  const vendors = Array.from({ length: 85 }, (_, i) => ({
    id: `VEN-${String(i + 1).padStart(3, "0")}`, name: `${["Royal Petals", "FrameStory", "Saffron Table", "Golden Hour", "Celebration House", "Moonlight"][i % 6]} ${i < 6 ? "Studio" : `Studio ${i + 1}`}`,
    owner: names[(i + 3) % names.length], category: categoryNames[i % 8], specialty: specialties[i % 8],
    location: areas[i % 6], description: "Event services and tailored packages.", rating: 4.5 + (i % 5) / 10, reviews: 12 + i % 40, price: 8000 + (i % 9) * 2500, availability: "Available", status: i < 12 ? "Pending" : "Approved",
    featured: i >= 12 && i < 18 ? "Yes" : "No", portfolio: "Sample portfolio", packages: "Standard and premium", documents: "Sample application"
  }));
  const managers = Array.from({ length: 15 }, (_, i) => ({
    id: `EM-${String(i + 1).padStart(3, "0")}`, name: `${names[(i + 2) % 12]} ${["Rao", "Mehta", "Kapoor"][i % 3]}`,
    email: `manager${i + 1}@example.com`, organization: `Celebration Studio ${i + 1}`, experience: `${2 + i % 8} years`, portfolio: "Sample event portfolio", vendors: vendors[(i + 12) % 85].name, payments: "No recorded payouts",
    assigned: `EVT-${String(i + 1).padStart(3, "0")}`, status: "Verified"
  }));
  const bookings = Array.from({ length: 120 }, (_, i) => {
    const amount = i < 50 ? 4500 : i < 95 ? 5000 : 2500 + (i % 7) * 500;
    return { id: `BK-${String(i + 1).padStart(4, "0")}`, customer: customers[i].name, vendor: vendors[(i + 12) % 85].name,
      service: categoryNames[i % 8], date: dateAt(-Math.floor(i / 20), 2 + i % 25), time: "17:00", location: areas[i % 6],
      amount, commission: Math.round(amount * .1), payment: i < 95 ? "Paid" : "Pending", status: i < 95 ? "Completed" : i < 108 ? "Confirmed" : "Pending" };
  });
  return {
    customers, vendors, managers, bookings,
    urgent: Array.from({ length: 5 }, (_, i) => ({ id: `URG-00${i + 1}`, customer: customers[i].name, service: categoryNames[i], location: areas[i], date: dateAt(0, 22 + i), time: "18:00", budget: 15000 + i * 2500, vendor: "", response: "Awaiting response", status: "New" })),
    events: Array.from({ length: 20 }, (_, i) => ({ id: `EVT-${String(i + 1).padStart(3, "0")}`, name: `${["Wedding", "Birthday", "Corporate Event", "Brand Launch"][i % 4]} celebration`, customer: customers[i].name, manager: managers[i % 15].name, date: dateAt(i % 3, 5 + i), location: areas[i % 6], status: i % 3 ? "Upcoming" : "Completed" })),
    categories: categoryNames.map((name, i) => ({ id: `CAT-${i + 1}`, name, specialty: specialties[i], status: "Active" })),
    expenses: [0, 1, 2].map((i) => ({ id: `EXP-${i + 1}`, name: ["Marketing", "Operations", "Software"][i], amount: [3200, 2100, 1500][i], date: dateAt(-i, 8), status: "Paid" })),
    reviews: Array.from({ length: 8 }, (_, i) => ({ id: `REV-${i + 1}`, customer: customers[i].name, vendor: vendors[i + 12].name, rating: 4 + i % 2, comment: "The event team was helpful and organized.", response: "", status: "Published" })),
    marketing: [{ id: "MKT-1", name: "Wedding season", type: "Homepage banner", content: "Celebrate moments worth celebrating", status: "Active" }, { id: "MKT-2", name: "Festive offer", type: "Coupon", content: "FESTIVE10", status: "Draft" }],
    assistant: [{ id: "AI-1", customer: customers[0].name, channel: "Website", topic: "Wedding planning", usage: 12, cost: 0, status: "Resolved" }, { id: "AI-2", customer: customers[1].name, channel: "WhatsApp", topic: "Urgent photography", usage: 4, cost: 0, status: "Needs support" }],
    support: [{ id: "SUP-1", customer: customers[2].name, topic: "Booking date clarification", status: "Open" }, { id: "SUP-2", customer: customers[3].name, topic: "Payment query", status: "In progress" }],
    notifications: [{ id: "NOT-1", name: "New vendor application", message: "A sample vendor application is awaiting review.", status: "Unread" }, { id: "NOT-2", name: "Urgent request", message: "A sample urgent request needs assignment.", status: "Unread" }],
    team: [["CEO / Super Admin", "Platform operations and strategy"], ["CTO", "Technology and system operations"], ["COO", "Vendors, bookings and events"], ["CFO", "Finance, expenses and payouts"], ["CMO", "Marketing and customer analytics"], ["CPO", "Product features and feedback"]].map(([name, scope], i) => ({ id: `TEAM-${i + 1}`, name, scope, status: "Reference" })),
    settings: { platformName: "Shubhakaary", city: "Hyderabad", socialLink: "https://www.instagram.com/shubhakaary_360/", announcement: "" }
  };
}

export const adminFields = {
  customers: [["name","Name"],["email","Email"],["phone","Mobile"],["location","Location"],["registered","Registration date","date"],["complaints","Complaints"],["status","Account status",["Active","Blocked","Suspended"]]],
  vendors: [["name","Business name"],["owner","Owner"],["category","Category"],["specialty","Specialisation"],["location","Location"],["description","Description"],["rating","Rating","number"],["reviews","Review count","number"],["price","Starting price","number"],["availability","Availability",["Available","Unavailable"]],["portfolio","Portfolio"],["packages","Packages"],["documents","Verification documents"],["status","Verification",["Pending","Approved","Rejected","Suspended"]],["featured","Featured",["No","Yes"]]],
  managers: [["name","Name"],["email","Email"],["organization","Organization"],["experience","Experience"],["assigned","Assigned events"],["vendors","Associated vendors"],["portfolio","Portfolio"],["payments","Payment history"],["status","Verification",["Pending","Verified","Suspended"]]],
  categories: [["name","Category"],["specialty","Subcategories"],["image","Category image URL"],["status","Status",["Active","Inactive"]]],
  bookings: [["customer","Customer"],["vendor","Vendor"],["service","Service"],["date","Event date","date"],["time","Time","time"],["location","Location"],["amount","Booking amount","number"],["commission","Commission","number"],["payment","Payment",["Pending","Paid","Refunded"]],["status","Booking status",["Pending","Confirmed","Completed","Cancelled"]]],
  urgent: [["customer","Customer"],["service","Service"],["location","Location"],["date","Date","date"],["time","Time","time"],["budget","Budget","number"],["vendor","Assigned vendor"],["response","Vendor response"],["status","Status",["New","Assigned","Confirmed","Completed","Cancelled"]]],
  events: [["name","Event name"],["customer","Customer"],["manager","Event manager"],["date","Date","date"],["location","Location"],["status","Status",["Upcoming","Completed","Cancelled"]]],
  expenses: [["name","Expense"],["amount","Amount","number"],["date","Date","date"],["status","Status",["Pending","Paid"]]],
  reviews: [["customer","Customer"],["vendor","Vendor"],["rating","Rating","number"],["comment","Review"],["response","Response"],["status","Status",["Published","Hidden"]]],
  marketing: [["name","Title"],["type","Type",["Homepage banner","Coupon","Offer","Announcement","Event image","Social link"]],["content","Content"],["status","Status",["Draft","Active","Archived"]]],
  assistant: [["customer","Customer"],["channel","Channel",["Website","WhatsApp"]],["topic","Conversation topic"],["usage","Usage","number"],["cost","Cost","number"],["status","Status",["Open","Needs support","Resolved"]]],
  support: [["customer","Customer"],["topic","Issue"],["status","Status",["Open","In progress","Resolved"]]],
  notifications: [["name","Title"],["message","Message"],["status","Status",["Unread","Read"]]]
};
