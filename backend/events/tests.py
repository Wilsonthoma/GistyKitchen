from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient

from .models import MenuItem


class PublicCatalogAndInquiryTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_public_inquiry_accepts_frontend_field_aliases(self):
        response = self.client.post(
            reverse("inquiry-list"),
            {
                "full_name": "Jane Wanjiku",
                "phone": "0712345678",
                "email": "jane@example.com",
                "guest_count": 120,
                "package_interest": "Weddings & Receptions",
                "custom_menu_requested": True,
                "message": "Garden wedding consultation",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["name"], "Jane Wanjiku")
        self.assertEqual(response.data["estimated_guests"], 120)
        self.assertEqual(response.data["package_topic"], "Weddings & Receptions")
        self.assertTrue(response.data["custom_menu_requested"])

    def test_catalog_endpoint_returns_active_menu_items(self):
        MenuItem.objects.create(
            name="Pilau",
            category=MenuItem.Category.MAIN,
            service_slug="weddings-receptions",
            is_available=True,
        )

        response = self.client.get(reverse("catalog-overview"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["currency"], "KES")
        self.assertEqual(len(response.data["menus"]), 1)
        self.assertEqual(response.data["menus"][0]["name"], "Pilau")
