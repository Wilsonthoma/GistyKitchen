from io import BytesIO, StringIO
from tempfile import TemporaryDirectory
from decimal import Decimal

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from django.urls import reverse
from PIL import Image
from rest_framework.test import APIClient

from .models import (
    BlogPost,
    Customer,
    Event,
    EventAllocationItem,
    MenuItem,
    ServiceOffering,
)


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

    def test_public_inquiry_rejects_invalid_phone_as_validation_error(self):
        response = self.client.post(
            reverse("inquiry-list"),
            {
                "full_name": "Jane Wanjiku",
                "phone": "not a phone number",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("phone", response.data)

    def test_public_inquiry_data_is_persisted_and_available_to_admin(self):
        from django.contrib.auth import get_user_model

        message = (
            "Estimated budget (KES): KES 50000\n"
            "Dietary needs or menu preferences: No nuts\n"
            "Garden wedding consultation"
        )
        response = self.client.post(
            reverse("inquiry-list"),
            {
                "full_name": "Jane Wanjiku",
                "phone": "0712345678",
                "email": "jane@example.com",
                "event_date": "2027-01-20",
                "estimated_guests": 120,
                "package_interest": "Weddings & Receptions",
                "custom_menu_requested": True,
                "message": message,
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201, response.data)

        admin = get_user_model().objects.create_superuser(
            username="inquiry-admin",
            email="inquiry-admin@example.com",
            password="test-password",
        )
        self.client.force_authenticate(user=admin)
        admin_response = self.client.get(reverse("inquiry-list"))

        self.assertEqual(admin_response.status_code, 200)
        inquiry = admin_response.data[0]
        self.assertEqual(inquiry["name"], "Jane Wanjiku")
        self.assertEqual(inquiry["email"], "jane@example.com")
        self.assertEqual(inquiry["event_date"], "2027-01-20")
        self.assertEqual(inquiry["estimated_guests"], 120)
        self.assertEqual(inquiry["package_topic"], "Weddings & Receptions")
        self.assertTrue(inquiry["custom_menu_requested"])
        self.assertEqual(inquiry["message"], message)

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

    def test_admin_created_catalog_items_are_available_to_public_catalog(self):
        from django.contrib.auth import get_user_model

        admin = get_user_model().objects.create_superuser(
            username="catalog-admin",
            email="admin@example.com",
            password="test-password",
        )
        self.client.force_authenticate(user=admin)

        service_response = self.client.post(
            reverse("service-offering-list"),
            {
                "title": "Custom Events",
                "slug": "custom-events",
            },
            format="json",
        )
        menu_response = self.client.post(
            reverse("menu-item-list"),
            {
                "name": "Pilau",
                "category": MenuItem.Category.MAIN,
                "service_slug": "custom-events",
            },
            format="json",
        )
        package_response = self.client.post(
            reverse("catering-package-list"),
            {
                "name": "Custom Package",
                "service_slug": "custom-events",
                "price_kes": "1500.00",
                "features": ["Pilau", "Salad"],
            },
            format="json",
        )
        gallery_response = self.client.post(
            reverse("gallery-item-list"),
            {
                "title": "Custom Event Setup",
                "service_slug": "custom-events",
            },
            format="json",
        )

        self.assertEqual(service_response.status_code, 201, service_response.data)
        self.assertEqual(service_response.data["summary"], "")
        self.assertEqual(menu_response.status_code, 201, menu_response.data)
        self.assertEqual(package_response.status_code, 201, package_response.data)
        self.assertEqual(gallery_response.status_code, 201, gallery_response.data)

        self.client.force_authenticate(user=None)
        public_response = self.client.get(reverse("catalog-overview"))

        self.assertEqual(public_response.status_code, 200)
        self.assertEqual(
            [service["slug"] for service in public_response.data["services"]],
            ["custom-events"],
        )
        self.assertEqual(
            [item["name"] for item in public_response.data["menus"]],
            ["Pilau"],
        )
        self.assertEqual(
            [item["name"] for item in public_response.data["packages"]],
            ["Custom Package"],
        )
        self.assertEqual(
            [item["title"] for item in public_response.data["gallery"]],
            ["Custom Event Setup"],
        )

    def test_admin_service_image_upload_is_saved_and_visible_in_public_catalog(self):
        from django.contrib.auth import get_user_model

        admin = get_user_model().objects.create_superuser(
            username="service-image-admin",
            email="service-image-admin@example.com",
            password="test-password",
        )
        self.client.force_authenticate(user=admin)

        image_buffer = BytesIO()
        Image.new("RGB", (1, 1), color="red").save(image_buffer, format="PNG")

        with TemporaryDirectory() as media_root:
            with override_settings(MEDIA_ROOT=media_root):
                response = self.client.post(
                    reverse("service-offering-list"),
                    {
                        "title": "Wedding Catering",
                        "slug": "weddings-receptions",
                        "summary": "Catering for wedding receptions.",
                        "is_active": True,
                        "image": SimpleUploadedFile(
                            "wedding.png",
                            image_buffer.getvalue(),
                            content_type="image/png",
                        ),
                        "video": SimpleUploadedFile(
                            "wedding.mp4",
                            b"test video bytes",
                            content_type="video/mp4",
                        ),
                    },
                    format="multipart",
                )

                self.assertEqual(response.status_code, 201, response.data)
                self.assertTrue(response.data["resolved_image_url"])
                self.assertTrue(response.data["resolved_video_url"])
                self.assertEqual(ServiceOffering.objects.count(), 1)
                service = ServiceOffering.objects.get()
                self.assertTrue(service.is_active)
                self.assertTrue(service.image.storage.exists(service.image.name))
                self.assertTrue(service.video.storage.exists(service.video.name))

                self.client.force_authenticate(user=None)
                catalog_response = self.client.get(reverse("catalog-overview"))

                self.assertEqual(catalog_response.status_code, 200)
                self.assertEqual(
                    len(catalog_response.data["services"]),
                    1,
                    catalog_response.data,
                )
                self.assertTrue(catalog_response.data["services"][0]["resolved_image_url"])
                self.assertTrue(catalog_response.data["services"][0]["resolved_video_url"])

    def test_admin_gallery_video_upload_is_stored_and_visible_to_public(self):
        from django.contrib.auth import get_user_model

        admin = get_user_model().objects.create_superuser(
            username="gallery-video-admin",
            email="gallery-video-admin@example.com",
            password="test-password",
        )
        self.client.force_authenticate(user=admin)

        with TemporaryDirectory() as media_root:
            with override_settings(MEDIA_ROOT=media_root):
                response = self.client.post(
                    reverse("gallery-item-list"),
                    {
                        "title": "Reception highlights",
                        "service_slug": "weddings-receptions",
                        "is_active": True,
                        "video": SimpleUploadedFile(
                            "reception.webm",
                            b"test video bytes",
                            content_type="video/webm",
                        ),
                    },
                    format="multipart",
                )

                self.assertEqual(response.status_code, 201, response.data)
                self.assertTrue(response.data["resolved_video_url"])

                self.client.force_authenticate(user=None)
                public_response = self.client.get(reverse("catalog-overview"))

                self.assertEqual(public_response.status_code, 200)
                self.assertEqual(len(public_response.data["gallery"]), 1)
                self.assertTrue(
                    public_response.data["gallery"][0]["resolved_video_url"]
                )

                self.client.force_authenticate(user=admin)
                remove_response = self.client.patch(
                    reverse("gallery-item-detail", args=[response.data["id"]]),
                    {"remove_video": True},
                    format="json",
                )
                self.assertEqual(remove_response.status_code, 200, remove_response.data)
                self.assertEqual(remove_response.data["resolved_video_url"], "")

    def test_gallery_rejects_two_media_files_and_catalog_enforces_word_limits(self):
        from django.contrib.auth import get_user_model

        admin = get_user_model().objects.create_superuser(
            username="catalog-validation-admin",
            email="catalog-validation-admin@example.com",
            password="test-password",
        )
        self.client.force_authenticate(user=admin)

        image_buffer = BytesIO()
        Image.new("RGB", (1, 1), color="red").save(image_buffer, format="PNG")
        gallery_response = self.client.post(
            reverse("gallery-item-list"),
            {
                "title": "Two media files",
                "image": SimpleUploadedFile(
                    "photo.png", image_buffer.getvalue(), content_type="image/png"
                ),
                "video": SimpleUploadedFile(
                    "clip.mp4", b"video bytes", content_type="video/mp4"
                ),
            },
            format="multipart",
        )

        self.assertEqual(gallery_response.status_code, 400)
        self.assertIn("image", gallery_response.data)

        service_response = self.client.post(
            reverse("service-offering-list"),
            {
                "title": "Long Overview",
                "slug": "long-overview",
                "overview": " ".join(["word"] * 101),
            },
            format="json",
        )
        self.assertEqual(service_response.status_code, 400)
        self.assertIn("overview", service_response.data)

        service_area_response = self.client.post(
            reverse("service-offering-list"),
            {
                "title": "Long Service Area",
                "slug": "long-service-area",
                "where": " ".join(["place"] * 13),
            },
            format="json",
        )
        self.assertEqual(service_area_response.status_code, 400)
        self.assertIn("where", service_area_response.data)

        gallery_caption_response = self.client.post(
            reverse("gallery-item-list"),
            {
                "title": "Long Caption",
                "caption": " ".join(["word"] * 41),
            },
            format="json",
        )
        self.assertEqual(gallery_caption_response.status_code, 400)
        self.assertIn("caption", gallery_caption_response.data)


class BlogPostFlowTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_admin_blog_post_is_stored_managed_and_published_to_public(self):
        from django.contrib.auth import get_user_model

        admin = get_user_model().objects.create_superuser(
            username="blog-admin",
            email="blog-admin@example.com",
            password="test-password",
        )
        self.client.force_authenticate(user=admin)

        image_buffer = BytesIO()
        Image.new("RGB", (1, 1), color="red").save(image_buffer, format="PNG")

        with TemporaryDirectory() as media_root:
            with override_settings(MEDIA_ROOT=media_root):
                create_response = self.client.post(
                    reverse("blog-post-list"),
                    {
                        "title": "Planning a Great Event",
                        "summary": "A concise guide to planning event catering.",
                        "content": "Start with the guest list.\nThen plan the menu.",
                        "is_active": "false",
                        "image": SimpleUploadedFile(
                            "event-guide.png",
                            image_buffer.getvalue(),
                            content_type="image/png",
                        ),
                    },
                    format="multipart",
                )

                self.assertEqual(create_response.status_code, 201, create_response.data)
                post = BlogPost.objects.get()
                self.assertEqual(post.slug, "planning-a-great-event")
                self.assertEqual(post.content, "Start with the guest list.\nThen plan the menu.")
                self.assertFalse(post.is_active)
                self.assertTrue(post.image.storage.exists(post.image.name))

                admin_list = self.client.get(reverse("blog-post-list"))
                self.assertEqual(admin_list.status_code, 200)
                self.assertEqual(len(admin_list.data), 1)

                self.client.force_authenticate(user=None)
                public_list = self.client.get(reverse("blog-post-list"))
                self.assertEqual(public_list.status_code, 200)
                self.assertEqual(public_list.data, [])

                self.client.force_authenticate(user=admin)
                publish_response = self.client.patch(
                    reverse("blog-post-detail", args=[post.id]),
                    {"is_active": True},
                    format="json",
                )
                self.assertEqual(publish_response.status_code, 200, publish_response.data)

                self.client.force_authenticate(user=None)
                public_list = self.client.get(reverse("blog-post-list"))
                self.assertEqual(public_list.status_code, 200)
                self.assertEqual(len(public_list.data), 1)
                self.assertEqual(public_list.data[0]["title"], "Planning a Great Event")
                self.assertEqual(
                    public_list.data[0]["content"],
                    "Start with the guest list.\nThen plan the menu.",
                )
                self.assertTrue(public_list.data[0]["resolved_image_url"])

                self.client.force_authenticate(user=admin)
                delete_response = self.client.delete(
                    reverse("blog-post-detail", args=[post.id])
                )
                self.assertEqual(delete_response.status_code, 204)
                self.assertFalse(BlogPost.objects.exists())

    def test_public_users_cannot_create_blog_posts(self):
        response = self.client.post(
            reverse("blog-post-list"),
            {
                "title": "Unauthorized article",
                "summary": "Must not be stored.",
                "content": "Only administrators can create articles.",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 403)
        self.assertFalse(BlogPost.objects.exists())


class EventAllocationItemTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        from django.contrib.auth import get_user_model

        self.admin = get_user_model().objects.create_superuser(
            username="allocation-admin",
            email="allocation-admin@example.com",
            password="test-password",
        )
        self.customer = Customer.objects.create(
            name="Test Client", phone="254712345678"
        )
        self.event = Event.objects.create(
            customer=self.customer,
            event_name="Allocation Test Event",
            event_type=Event.EventType.WEDDING,
            event_date="2027-06-15",
            guest_count=120,
            total_quote=Decimal("80000.00"),
            agreement_confirmed=True,
        )

    def test_manual_allocation_item_creation(self):
        self.client.force_authenticate(user=self.admin)
        response = self.client.post(
            f"/api/events/{self.event.id}/allocation-items/",
            {
                "product_name": "Chafing Dish Rental",
                "quantity": "5",
                "unit_price": "1200.00",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(response.data["product_name"], "Chafing Dish Rental")
        self.assertEqual(Decimal(response.data["total_amount"]), Decimal("6000.00"))
        self.assertEqual(
            EventAllocationItem.objects.filter(event=self.event).count(), 1
        )

    def test_csv_allocation_upload(self):
        self.client.force_authenticate(user=self.admin)
        csv_content = (
            "product,quantity,amount\n"
            "Chafing Dish Rental,5,1200\n"
            "Serving Spoons,20,150\n"
            "Napkins (pack),10,250\n"
        )
        upload = SimpleUploadedFile(
            "allocation.csv",
            csv_content.encode("utf-8"),
            content_type="text/csv",
        )

        response = self.client.post(
            f"/api/events/{self.event.id}/allocation-items/",
            {"csv_file": upload},
            format="multipart",
        )

        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(response.data["count"], 3)
        self.assertEqual(
            EventAllocationItem.objects.filter(event=self.event).count(), 3
        )
        total = sum(
            item.total_amount
            for item in EventAllocationItem.objects.filter(event=self.event)
        )
        self.assertEqual(total, Decimal("8500.00"))

    def test_csv_allocation_upload_rejects_bad_rows(self):
        self.client.force_authenticate(user=self.admin)
        csv_content = (
            "product,quantity,amount\n"
            "Chafing Dish Rental,5,1200\n"
            ",3,500\n"
            "Bad Row,abc,xyz\n"
        )
        upload = SimpleUploadedFile(
            "bad-allocation.csv",
            csv_content.encode("utf-8"),
            content_type="text/csv",
        )

        response = self.client.post(
            f"/api/events/{self.event.id}/allocation-items/",
            {"csv_file": upload},
            format="multipart",
        )

        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(response.data["count"], 1)
        self.assertGreaterEqual(len(response.data["errors"]), 2)

    def test_event_serializer_includes_allocation_items(self):
        EventAllocationItem.objects.create(
            event=self.event,
            product_name="Chafing Dish Rental",
            quantity=Decimal("5"),
            unit_price=Decimal("1200.00"),
        )

        self.client.force_authenticate(user=self.admin)
        response = self.client.get(f"/api/events/{self.event.id}/")

        self.assertEqual(response.status_code, 200)
        self.assertIn("allocation_items", response.data)
        self.assertEqual(len(response.data["allocation_items"]), 1)
        self.assertEqual(
            response.data["allocation_items"][0]["product_name"],
            "Chafing Dish Rental",
        )