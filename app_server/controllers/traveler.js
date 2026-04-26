const { fetchTrips } = require("../services/travlr-api");

class TravelerController {
  constructor() {
    this.home = this.home.bind(this);
    this.travel = this.travel.bind(this);
    this.rooms = this.rooms.bind(this);
    this.meals = this.meals.bind(this);
    this.news = this.news.bind(this);
    this.about = this.about.bind(this);
    this.contact = this.contact.bind(this);
  }

  navigation(currentPage) {
    const items = [
      { key: "home", label: "Home", href: "/" },
      { key: "travel", label: "Travel", href: "/travel" },
      { key: "rooms", label: "Rooms", href: "/rooms" },
      { key: "meals", label: "Meals", href: "/meals" },
      { key: "news", label: "News", href: "/news" },
      { key: "about", label: "About", href: "/about" },
      { key: "contact", label: "Contact", href: "/contact" },
    ];

    return items.map((item) => ({
      ...item,
      selected: item.key === currentPage,
      active: item.key === currentPage,
    }));
  }

  async home(request, response) {
    try {
      const trips = await fetchTrips(request);
      const featuredTrips = trips.slice(0, 2);

      response.render("home", {
        title: "Travlr Getaways",
        pageTitle: "Enjoy the Summer with Us!",
        navigation: this.navigation("home"),
        heroText:
          "Take a break by the sea with Travlr Getaways. We offer clean rooms, fresh meals, and fun beach trips for solo travelers, couples, and families. You can relax, swim, eat well, and enjoy the view all day.",
        featuredTrips,
        showFeaturedTripsEmptyState: featuredTrips.length === 0,
        testimonial:
          "The room was clean, the staff was kind, and the beach was only a short walk away. We want to come back next year.",
        testimonialName: "Maria Lopez",
      });
    } catch (_error) {
      response.status(500).render("home", {
        title: "Travlr Getaways",
        pageTitle: "Enjoy the Summer with Us!",
        navigation: this.navigation("home"),
        heroText:
          "Take a break by the sea with Travlr Getaways. We offer clean rooms, fresh meals, and fun beach trips for solo travelers, couples, and families. You can relax, swim, eat well, and enjoy the view all day.",
        featuredTrips: [],
        showFeaturedTripsEmptyState: false,
        testimonial:
          "The room was clean, the staff was kind, and the beach was only a short walk away. We want to come back next year.",
        testimonialName: "Maria Lopez",
        loadError: "Sorry, trip details are not ready right now.",
      });
    }
  }

  async travel(request, response) {
    try {
      const trips = await fetchTrips(request);

      response.render("travel", {
        title: "Travel - Travlr Getaways",
        pageTitle: "Travel",
        navigation: this.navigation("travel"),
        trips,
        showTripsEmptyState: trips.length === 0,
      });
    } catch (_error) {
      response.status(500).render("travel", {
        title: "Travel - Travlr Getaways",
        pageTitle: "Travel",
        navigation: this.navigation("travel"),
        trips: [],
        showTripsEmptyState: false,
        loadError: "Sorry, trips are not ready right now.",
      });
    }
  }

  rooms(_request, response) {
    response.render("rooms", {
      title: "Rooms - Travlr Getaways",
      pageTitle: "Rooms",
      navigation: this.navigation("rooms"),
      rooms: [
        {
          name: "First Class Room",
          imagePath: "/images/first-class.jpg",
          alt: "First class room",
          description:
            "This room gives you more space, a quiet place to rest, and a comfortable bed for a longer stay.",
          rate: "$220 / Day",
        },
        {
          name: "Deluxe Room",
          imagePath: "/images/deluxe.jpg",
          alt: "Deluxe room",
          description:
            "The deluxe room is a nice choice for guests who want comfort, simple style, and easy access to the beach.",
          rate: "$150 / Day",
        },
        {
          name: "Suite Room",
          imagePath: "/images/suite.jpg",
          alt: "Suite room",
          description:
            "Our suite room is good for guests who want extra room, a calm setting, and a little more privacy.",
          rate: "$180 / Day",
        },
      ],
    });
  }

  meals(_request, response) {
    response.render("meals", {
      title: "Meals - Travlr Getaways",
      pageTitle: "Meals",
      navigation: this.navigation("meals"),
      meals: [
        {
          name: "Seafood Special",
          imagePath: "/images/seafoods.jpg",
          alt: "Seafood special",
          featuredDish: "Fried Salmon Special",
          description:
            "Fresh salmon with rice, vegetables, and our house lemon sauce. It is a light meal for lunch or dinner.",
        },
        {
          name: "Sweet Desserts",
          imagePath: "/images/desserts.jpg",
          alt: "Desserts",
          featuredDish: "Choco Ice Cream Sandwich",
          description:
            "Cold, sweet, and easy to share after a day at the beach.",
        },
        {
          name: "Buffet",
          imagePath: "/images/buffet.jpg",
          alt: "Buffet",
          featuredDish: "Mixed Buffet",
          description:
            "A full table with seafood, grilled meat, rice, salad, and simple desserts for families and groups.",
        },
      ],
    });
  }

  news(_request, response) {
    response.render("news", {
      title: "News - Travlr Getaways",
      pageTitle: "News",
      navigation: this.navigation("news"),
      latestNews: [
        "2026 Best Beaches Guide",
        "Top 10 Diving Spots",
        "New sunset boat trips this month",
        "Family beach games this weekend",
      ],
      vacationTips: [
        "What to bring to the beach",
        "Planning fun activities",
        "Simple diving checklist",
        "Basic first aid",
        "How to build a sand castle",
        "Sun care tips",
      ],
      article: {
        title: "Experience Kayaking!",
        date: "March 3, 2026",
        author: "Travlr Team",
        imagePath: "/images/kayak.jpg",
        alt: "Kayaking",
        paragraphs: [
          "Kayaking is one of the easiest activities for new guests this season. The water is calm in the morning, and our team gives a short safety talk before each trip.",
          "Guests can choose a short ride near the shore or a longer ride with a guide. Life jackets and basic gear are ready at the activity desk.",
          "If you want to join, please book early at the front desk. Small group times fill up fast on busy weekends.",
        ],
      },
    });
  }

  about(_request, response) {
    response.render("about", {
      title: "About - Travlr Getaways",
      pageTitle: "About",
      navigation: this.navigation("about"),
      intro: [
        "Travlr Getaways is a simple beach resort for guests who want rest, sun, and easy travel. We focus on clean rooms, friendly service, and a calm place near the water.",
        "Our team helps guests with check-in, travel ideas, food options, and local tips. We want every visit to feel easy from the first day to the last day.",
      ],
      crewText:
        "Our staff includes front desk workers, room service, kitchen staff, and local guides who know the area well.",
      amenitiesText:
        "Guests can enjoy beach access, room service, meal options, and help with day trips and simple travel plans.",
      guestsText:
        "Many guests come back each year. Families, couples, and friends all enjoy the quiet beach, good food, and warm service.",
      goalText:
        "We always try to improve the guest experience. If you have questions or ideas, our team is happy to help.",
    });
  }

  contact(_request, response) {
    response.render("contact", {
      title: "Contact - Travlr Getaways",
      pageTitle: "Contact",
      navigation: this.navigation("contact"),
      contact: {
        address: "123 Ocean View Road, Miami, FL 33101",
        phone: "1-800-555-2010",
        fax: "1-800-555-2011",
      },
    });
  }
}

module.exports = new TravelerController();
