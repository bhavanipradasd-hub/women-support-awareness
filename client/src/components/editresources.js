/* global db */

db.editresources.insertMany([{
        "resourceId": 1,
        "title": "Women's Safety Awareness",
        "category": "Safety",
        "description": "Updated information about women's personal safety",
        "content": "Learn about personal safety, legal rights, and safety awareness.",
        "status": "Updated",
        "updatedDate": new Date()
    },
    {
        "resourceId": 2,
        "title": "Women Education",
        "category": "Education",
        "description": "Updated information about educational opportunities",
        "content": "Explore scholarships, skill development, and educational opportunities for women.",
        "status": "Updated",
        "updatedDate": new Date()
    },
    {
        "resourceId": 3,
        "title": "Women Health Awareness",
        "category": "Health",
        "description": "Updated women's health awareness information",
        "content": "Learn about health awareness, hygiene, and wellness.",
        "status": "Updated",
        "updatedDate": new Date()
    }
])