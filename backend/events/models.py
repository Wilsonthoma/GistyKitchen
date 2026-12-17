from django.core.validators import FileExtensionValidator
from django.db import models
from django.utils.text import slugify

from cloudinary_storage.storage import VideoMediaCloudinaryStorage


class Customer(models.Model):
    name = models.CharField(max_length=200)
    phone = models.CharField(max_length=15, unique=True)  # Format: 2547XXXXXXXX or 2541XXXXXXXX
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.phone})"


class EventCategory(models.Model):
    name = models.CharField(max_length=120, unique=True)
    slug = models.SlugField(max_length=140, unique=True)
    description = models.TextField(blank=True, default="")
    is_active = models.BooleanField(default=True)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "name"]
        verbose_name_plural = "Event categories"

    def __str__(self):
        return self.name


class ServiceOffering(models.Model):
    title = models.CharField(max_length=150)
    slug = models.SlugField(max_length=160, blank=True, default="")
    summary = models.TextField(blank=True, default="")
    image = models.ImageField(upload_to="catalog/services/", blank=True, null=True)
    video = models.FileField(
        upload_to="catalog/services/videos/",
        storage=VideoMediaCloudinaryStorage(),
        validators=[FileExtensionValidator(["mp4", "webm", "mov", "m4v"])],
        blank=True,
        null=True,
    )
    icon_key = models.CharField(max_length=60, blank=True, default="")
    overview = models.TextField(blank=True, default="")
    who_for = models.CharField(max_length=200, blank=True, default="")
    where = models.CharField(max_length=200, blank=True, default="")
    included = models.TextField(blank=True, default="")
    pricing_summary = models.CharField(max_length=200, blank=True, default="")
    next_step = models.CharField(max_length=200, blank=True, default="")
    cta_primary = models.CharField(max_length=200, blank=True, default="")
    cta_secondary = models.CharField(max_length=200, blank=True, default="")
    is_active = models.BooleanField(default=True)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "title"]

    def __str__(self):
        return self.title


class MenuItem(models.Model):
    class Category(models.TextChoices):
        MAIN = "main", "Main Dish"
        SIDE = "side", "Side & Accompaniment"
        DRINK = "drink", "Drink & Beverage"
        DESSERT = "dessert", "Dessert"
        WEDDINGS = "weddings-receptions", "Weddings & Receptions"
        CORPORATE = "corporate-conferences", "Corporate Conferences"
        GRADUATIONS = "graduations-family-gatherings", "Graduations & Family Gatherings"
        PRIVATE = "private-parties-milestones", "Private Parties & Milestones"
        TEA_BREAKS = "tea-breaks-refreshments", "Tea Breaks & Refreshments"
        BUFFET = "buffet-live-stations", "Buffet & Live Stations"
        DIETARY = "custom-dietary-menus", "Custom Dietary Menus"
        CREW = "onsite-crew-cleanup", "Onsite Crew & Cleanup"

    name = models.CharField(max_length=150)
    category = models.CharField(
        max_length=30,
        choices=Category.choices,
        default=Category.MAIN,
    )
    service_slug = models.CharField(max_length=80, blank=True, default="")
    description = models.TextField(blank=True, default="")
    serving_info = models.CharField(max_length=200, blank=True, default="")
    dietary_notes = models.CharField(max_length=200, blank=True, default="")
    image = models.ImageField(upload_to="catalog/menu-items/", blank=True, null=True)
    price_kes = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    is_available = models.BooleanField(default=True)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["category", "sort_order", "name"]

    def __str__(self):
        return self.name


class CateringPackage(models.Model):
    name = models.CharField(max_length=150)
    subtitle = models.CharField(max_length=200, blank=True, default="")
    service_slug = models.CharField(max_length=80, blank=True, default="")
    image = models.ImageField(upload_to="catalog/packages/", blank=True, null=True)
    price_kes = models.DecimalField(max_digits=12, decimal_places=2)
    per_guest = models.BooleanField(default=False)
    min_guests = models.PositiveIntegerField(null=True, blank=True)
    features = models.JSONField(default=list, blank=True)
    is_featured = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "price_kes"]

    def __str__(self):
        return self.name


class CompanyAsset(models.Model):
    name = models.CharField(max_length=150, unique=True)
    code = models.CharField(max_length=60, blank=True, default="")
    category = models.CharField(max_length=100, blank=True, default="")
    quantity_available = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "name"]

    def __str__(self):
        return self.name


class GalleryItem(models.Model):
    title = models.CharField(max_length=160)
    caption = models.TextField(blank=True, default="")
    service_slug = models.CharField(max_length=80, blank=True, default="")
    category = models.CharField(max_length=80, blank=True, default="")
    location = models.CharField(max_length=120, blank=True, default="")
    event_date = models.DateField(null=True, blank=True)
    is_featured = models.BooleanField(default=False)
    image = models.ImageField(upload_to="gallery/images/", blank=True, null=True)
    video = models.FileField(
        upload_to="gallery/videos/",
        storage=VideoMediaCloudinaryStorage(),
        validators=[FileExtensionValidator(["mp4", "webm", "mov", "m4v"])],
        blank=True,
        null=True,
    )
    is_active = models.BooleanField(default=True)
    sort_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["sort_order", "-created_at", "id"]

    def __str__(self):
        return self.title


class BlogPost(models.Model):
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    summary = models.TextField()
    content = models.TextField()
    image = models.ImageField(upload_to="blog/images/", blank=True, null=True)
    is_active = models.BooleanField(default=True)
    sort_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["sort_order", "-created_at", "id"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.title)[:200] or "blog-post"
            self.slug = base_slug
            suffix = 2
            while type(self).objects.filter(slug=self.slug).exclude(pk=self.pk).exists():
                suffix_text = f"-{suffix}"
                self.slug = f"{base_slug[:220 - len(suffix_text)]}{suffix_text}"
                suffix += 1
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class Event(models.Model):
    class EventType(models.TextChoices):
        WEDDING = "wedding", "Wedding"
        FUNERAL = "funeral", "Funeral"
        BIRTHDAY = "birthday", "Birthday"
        GRADUATION = "graduation", "Graduation"
        CORPORATE = "corporate", "Corporate"
        OTHER = "other", "Other"

    class Status(models.TextChoices):
        SCHEDULED = "scheduled", "Scheduled"
        ALLOCATED = "allocated", "Allocated"
        ACTIVE = "active", "Active"
        COMPLETED = "completed", "Completed"
        CANCELLED = "cancelled", "Cancelled"

    customer = models.ForeignKey(Customer, on_delete=models.PROTECT, related_name="events")
    event_name = models.CharField(max_length=200)
    event_type = models.CharField(
        max_length=20,
        choices=EventType.choices,
        default=EventType.OTHER,
    )
    service_slug = models.CharField(max_length=80, blank=True, default="")
    event_date = models.DateField()
    guest_count = models.PositiveIntegerField(default=0)
    total_quote = models.DecimalField(max_digits=12, decimal_places=2)

    agreement_confirmed = models.BooleanField(default=False)
    agreement_type = models.CharField(max_length=120, blank=True, default="")

    food_menu = models.CharField(max_length=200, blank=True, default="")
    asset_kit = models.CharField(max_length=200, blank=True, default="")
    asset_allocations = models.JSONField(default=list, blank=True)
    staff_count = models.PositiveIntegerField(default=0)
    internal_budget = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True
    )

    notes = models.TextField(blank=True, default="")
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.SCHEDULED
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.event_name} - {self.customer.name}"


class PaymentPlan(models.Model):
    event = models.OneToOneField(Event, on_delete=models.CASCADE, related_name="payment_plan")
    deposit_amount = models.DecimalField(max_digits=12, decimal_places=2)
    deposit_percent = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Plan for {self.event.event_name} (Deposit: KES {self.deposit_amount})"


class Installment(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        PAID = "paid", "Paid"
        OVERDUE = "overdue", "Overdue"
        FAILED = "failed", "Failed"

    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name="installments")
    label = models.CharField(max_length=100)  # "Deposit", "Balance"
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    due_date = models.DateField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    checkout_request_id = models.CharField(max_length=100, unique=True, null=True, blank=True)
    mpesa_receipt = models.CharField(max_length=50, unique=True, null=True, blank=True)
    paid_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.label} - KES {self.amount} ({self.status})"


class Inquiry(models.Model):
    class Status(models.TextChoices):
        NEW = "new", "New"
        CONTACTED = "contacted", "Contacted"
        CONVERTED = "converted", "Converted"
        CLOSED = "closed", "Closed"

    name = models.CharField(max_length=200)
    phone = models.CharField(max_length=20)
    email = models.EmailField(blank=True, default="")
    event_date = models.DateField()
    estimated_guests = models.PositiveIntegerField(null=True, blank=True)
    package_topic = models.CharField(max_length=150, default="Celebration Buffet")
    custom_menu_requested = models.BooleanField(default=False)
    message = models.TextField(blank=True, default="")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.NEW)
    converted_event = models.ForeignKey(
        Event,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="source_inquiries",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Inquiry from {self.name} ({self.event_date}) - {self.status}"


class EventAllocationItem(models.Model):
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="allocation_items",
    )
    product_name = models.CharField(max_length=200)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    total_amount = models.DecimalField(
        max_digits=12, decimal_places=2, blank=True, default=0
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at", "id"]

    def save(self, *args, **kwargs):
        self.total_amount = (self.quantity or 0) * (self.unit_price or 0)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.product_name} × {self.quantity} (Event {self.event_id})"


class EventAllocationDocument(models.Model):
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="allocation_documents",
    )
    document = models.FileField(
        upload_to="allocations/documents/%Y/%m/",
        validators=[
            FileExtensionValidator(
                ["csv", "pdf", "doc", "docx", "xls", "xlsx", "txt", "png", "jpg", "jpeg"]
            )
        ],
    )
    original_name = models.CharField(max_length=255, blank=True, default="")
    file_size = models.PositiveIntegerField(default=0)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-uploaded_at", "-id"]

    def save(self, *args, **kwargs):
        if self.document:
            if not self.original_name:
                self.original_name = getattr(self.document, "name", "").split("/")[-1]
            if not self.file_size and getattr(self.document, "size", None):
                self.file_size = self.document.size
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.original_name or self.document.name} (Event {self.event_id})"