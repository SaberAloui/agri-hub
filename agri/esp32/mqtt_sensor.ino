#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

// ─── CONFIG ───────────────────────────────────────────────
const char* WIFI_SSID      = "HUAWEI-2.4G-nW4H";
const char* WIFI_PASSWORD  = "3ZG2PfTk";

const char* MQTT_BROKER    = "192.168.0.3";   // your PC's IP on the local network
const int   MQTT_PORT      = 1883;
const char* MQTT_CLIENT_ID = "esp32-agrihub-01";

const int SEND_INTERVAL_MS = 10000;

// ─── SENSOR IDs (seeded by agri/backend/seed_test.py) ─────
const char* TEMP_SENSOR_ID_1   = "bb000001-0000-4000-8000-000000000001";  // Field Temp     – Zone A
const char* HUMIDITY_SENSOR_ID = "bb000001-0000-4000-8000-000000000002";  // Field Humidity – Zone A
const char* SOIL_SENSOR_ID_1   = "bb000001-0000-4000-8000-000000000003";  // Soil Moisture  – Zone A
const char* SOIL_SENSOR_ID_2   = "bb000001-0000-4000-8000-000000000004";  // Soil Moisture  – Zone B
const char* NITROGEN_SENSOR_ID = "bb000001-0000-4000-8000-000000000005";  // Nitrogen Flux  – Zone B
const char* LEAF_SENSOR_ID     = "bb000001-0000-4000-8000-000000000006";  // Leaf Wetness   – Zone C
const char* TEMP_SENSOR_ID_2   = "bb000001-0000-4000-8000-000000000007";  // Greenhouse Temp – Zone D

// ─── MQTT TOPICS ──────────────────────────────────────────
const char* TOPIC_TEMP     = "agrihub/sensors/temperature";
const char* TOPIC_HUMIDITY = "agrihub/sensors/humidity";
const char* TOPIC_SOIL     = "agrihub/sensors/soil_moisture";
const char* TOPIC_NITROGEN = "agrihub/sensors/nitrogen";
const char* TOPIC_LEAF     = "agrihub/sensors/leaf_wetness";
// ──────────────────────────────────────────────────────────

WiFiClient   espClient;
PubSubClient mqtt(espClient);

// ─── WIFI ─────────────────────────────────────────────────
void connectWifi() {
  Serial.print("Connecting to WiFi");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi connected — IP: " + WiFi.localIP().toString());
}

// ─── MQTT ─────────────────────────────────────────────────
void connectMQTT() {
  mqtt.setServer(MQTT_BROKER, MQTT_PORT);
  while (!mqtt.connected()) {
    Serial.print("Connecting to MQTT broker...");
    if (mqtt.connect(MQTT_CLIENT_ID)) {
      Serial.println(" connected.");
    } else {
      Serial.print(" failed, rc=");
      Serial.print(mqtt.state());
      Serial.println(" — retrying in 3s");
      delay(3000);
    }
  }
}

// ─── PUBLISH SENSOR ───────────────────────────────────────
void publishSensor(const char* topic, const char* sensorId, float value, int battery, int signal) {
  StaticJsonDocument<128> doc;
  doc["sensor_id"]       = sensorId;
  doc["value"]           = value;
  doc["battery"]         = battery;
  doc["signal_strength"] = signal;
  doc["status"]          = "ONLINE";

  char payload[128];
  serializeJson(doc, payload);

  if (mqtt.publish(topic, payload)) {
    Serial.println("OK   " + String(topic) + "  " + String(payload));
  } else {
    Serial.println("FAIL " + String(topic));
  }
}

// ─── SIMULATE VALUES ──────────────────────────────────────
float randomTemperature()  { return 15.0 + (random(0, 2500) / 100.0); }   // 15–40 °C
float randomHumidity()     { return 30.0 + (random(0, 6000) / 100.0); }   // 30–90 %
float randomSoilMoisture() { return 20.0 + (random(0, 6000) / 100.0); }   // 20–80 %
float randomNitrogen()     { return  5.0 + (random(0, 4500) / 100.0); }   // 5–50 ppm
float randomLeafWetness()  { return        random(0, 100)   / 100.0;  }   // 0.00–1.00 index
int   randomBattery()      { return random(70, 100); }
int   randomSignal()       { return random(60, 100); }

// ─── SETUP ────────────────────────────────────────────────
void setup() {
  Serial.begin(115200);
  randomSeed(analogRead(0));
  connectWifi();
  connectMQTT();
}

// ─── LOOP ─────────────────────────────────────────────────
void loop() {
  if (WiFi.status() != WL_CONNECTED) connectWifi();
  if (!mqtt.connected()) connectMQTT();
  mqtt.loop();

  int battery = randomBattery();
  int signal  = randomSignal();

  Serial.println("--- Sending readings ---");
  publishSensor(TOPIC_TEMP,     TEMP_SENSOR_ID_1,   randomTemperature(),  battery, signal);
  publishSensor(TOPIC_TEMP,     TEMP_SENSOR_ID_2,   randomTemperature(),  battery, signal);
  publishSensor(TOPIC_HUMIDITY, HUMIDITY_SENSOR_ID, randomHumidity(),     battery, signal);
  publishSensor(TOPIC_SOIL,     SOIL_SENSOR_ID_1,   randomSoilMoisture(), battery, signal);
  publishSensor(TOPIC_SOIL,     SOIL_SENSOR_ID_2,   randomSoilMoisture(), battery, signal);
  publishSensor(TOPIC_NITROGEN, NITROGEN_SENSOR_ID, randomNitrogen(),     battery, signal);
  publishSensor(TOPIC_LEAF,     LEAF_SENSOR_ID,     randomLeafWetness(),  battery, signal);

  delay(SEND_INTERVAL_MS);
}
