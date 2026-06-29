#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// ─── CONFIG ───────────────────────────────────────────────
const char* WIFI_SSID     = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

const char* API_BASE      = "http://192.168.1.100:8000";  // your backend IP
const char* LOGIN_EMAIL   = "demo@agrihub.com";
const char* LOGIN_PASSWORD= "password123";

// Sensor IDs from your database (check /api/sensors to get real IDs)
const char* TEMP_SENSOR_ID     = "REPLACE_WITH_TEMPERATURE_SENSOR_ID";
const char* HUMIDITY_SENSOR_ID = "REPLACE_WITH_HUMIDITY_SENSOR_ID";

const int SEND_INTERVAL_MS = 10000;  // send every 10 seconds
// ──────────────────────────────────────────────────────────

String jwtToken = "";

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

// ─── LOGIN ────────────────────────────────────────────────
bool login() {
  HTTPClient http;
  http.begin(String(API_BASE) + "/api/auth/login");
  http.addHeader("Content-Type", "application/json");

  StaticJsonDocument<128> body;
  body["email"]    = LOGIN_EMAIL;
  body["password"] = LOGIN_PASSWORD;
  String bodyStr;
  serializeJson(body, bodyStr);

  int code = http.POST(bodyStr);

  if (code == 200) {
    StaticJsonDocument<512> res;
    deserializeJson(res, http.getString());
    jwtToken = res["access_token"].as<String>();
    Serial.println("Login OK — token acquired");
    http.end();
    return true;
  }

  Serial.println("Login FAILED — HTTP " + String(code));
  http.end();
  return false;
}

// ─── PATCH SENSOR ─────────────────────────────────────────
void updateSensor(const char* sensorId, float value, int battery, int signal) {
  HTTPClient http;
  http.begin(String(API_BASE) + "/api/sensors/" + sensorId);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("Authorization", "Bearer " + jwtToken);

  StaticJsonDocument<128> body;
  body["value"]           = value;
  body["battery"]         = battery;
  body["signal_strength"] = signal;
  body["status"]          = "ONLINE";
  String bodyStr;
  serializeJson(body, bodyStr);

  int code = http.PATCH(bodyStr);

  if (code == 200) {
    Serial.println("Sensor " + String(sensorId) + " updated — value: " + String(value));
  } else if (code == 401) {
    Serial.println("Token expired — re-logging in...");
    login();
  } else {
    Serial.println("Update failed for " + String(sensorId) + " — HTTP " + String(code));
  }

  http.end();
}

// ─── SIMULATE VALUES ──────────────────────────────────────
float randomTemperature() {
  // realistic range: 15.0 — 40.0 °C
  return 15.0 + (random(0, 2500) / 100.0);
}

float randomHumidity() {
  // realistic range: 30.0 — 90.0 %
  return 30.0 + (random(0, 6000) / 100.0);
}

int randomBattery() {
  // simulate slight drain: 70 — 99 %
  return random(70, 100);
}

int randomSignal() {
  // simulate decent signal: 60 — 99 %
  return random(60, 100);
}

// ─── SETUP ────────────────────────────────────────────────
void setup() {
  Serial.begin(115200);
  randomSeed(analogRead(0));  // seed from floating analog pin

  connectWifi();
  login();
}

// ─── LOOP ─────────────────────────────────────────────────
void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi lost — reconnecting...");
    connectWifi();
  }

  float temp     = randomTemperature();
  float humidity = randomHumidity();
  int   battery  = randomBattery();
  int   signal   = randomSignal();

  Serial.println("--- Sending readings ---");
  Serial.println("Temperature : " + String(temp) + " °C");
  Serial.println("Humidity    : " + String(humidity) + " %");
  Serial.println("Battery     : " + String(battery) + " %");
  Serial.println("Signal      : " + String(signal) + " %");

  updateSensor(TEMP_SENSOR_ID,     temp,     battery, signal);
  updateSensor(HUMIDITY_SENSOR_ID, humidity, battery, signal);

  delay(SEND_INTERVAL_MS);
}
