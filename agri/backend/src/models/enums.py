import enum

class SensorType(str, enum.Enum):
    SOIL_MOISTURE = "SOIL_MOISTURE"
    AIR_TEMPERATURE = "AIR_TEMPERATURE"
    NITROGEN_FLUX = "NITROGEN_FLUX"
    LEAF_WETNESS = "LEAF_WETNESS"
    HUMIDITY = "HUMIDITY"

class SensorStatus(str, enum.Enum):
    ONLINE = "ONLINE"
    WARNING = "WARNING"
    OFFLINE = "OFFLINE"

class AlertSeverity(str, enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class ReportType(str, enum.Enum):
    YIELD = "YIELD"
    IRRIGATION = "IRRIGATION"
    SOIL = "SOIL"
    PEST = "PEST"

class ReportStatus(str, enum.Enum):
    READY = "ready"
    GENERATING = "generating"
    FAILED = "failed"

class SubscriptionStatus(str, enum.Enum):
    ACTIVE = "active"
    CANCELLED = "cancelled"
    PAST_DUE = "past_due"
    SUSPENDED = "suspended"
    PENDING = "pending"

class BillingCycle(str, enum.Enum):
    MONTHLY = "monthly"
    YEARLY = "yearly"

class InvoiceStatus(str, enum.Enum):
    PAID = "paid"
    PENDING = "pending"
    FAILED = "failed"
    REFUNDED = "refunded"

class UserRole(str, enum.Enum):
    ADMIN = "admin"
    USER = "user"