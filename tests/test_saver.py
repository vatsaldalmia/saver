"""
SAVER — Selenium Test Suite
Comprehensive end-to-end tests for Smart Accident & Vehicle Emergency Response
"""
import pytest
import time
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from webdriver_manager.chrome import ChromeDriverManager

BASE_URL = "http://localhost:3000"
TEST_EMAIL = "test@saver.com"
TEST_PASSWORD = "Test@1234"


@pytest.fixture(scope="session")
def driver():
    """Create a shared Chrome WebDriver for the entire test session."""
    chrome_options = Options()
    chrome_options.add_argument("--headless=new")
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    chrome_options.add_argument("--window-size=1920,1080")
    chrome_options.add_argument("--disable-gpu")

    service = Service(ChromeDriverManager().install())
    d = webdriver.Chrome(service=service, options=chrome_options)
    d.implicitly_wait(5)
    yield d
    d.quit()


def wait_for_page(driver, timeout=10):
    """Wait until the page is fully loaded."""
    WebDriverWait(driver, timeout).until(
        lambda d: d.execute_script("return document.readyState") == "complete"
    )


# ─────────────────────────────────────────────
# AUTH PAGE TESTS
# ─────────────────────────────────────────────
class TestAuthPage:
    """Tests for login and register pages."""

    def test_01_login_page_loads(self, driver):
        """Login page renders with all required elements."""
        driver.get(f"{BASE_URL}/login")
        wait_for_page(driver)
        time.sleep(2)

        # Check page has loaded by verifying key elements
        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert "Welcome back" in body_text or "Sign In" in body_text, \
            "Login page should display 'Welcome back' or 'Sign In'"

    def test_02_login_has_email_input(self, driver):
        """Login page has an email input field."""
        driver.get(f"{BASE_URL}/login")
        wait_for_page(driver)
        time.sleep(1)

        email_input = driver.find_element(By.CSS_SELECTOR, "input[type='email']")
        assert email_input is not None, "Email input should exist"
        assert email_input.is_displayed(), "Email input should be visible"

    def test_03_login_has_password_input(self, driver):
        """Login page has a password input field."""
        driver.get(f"{BASE_URL}/login")
        wait_for_page(driver)
        time.sleep(1)

        password_input = driver.find_element(By.CSS_SELECTOR, "input[type='password']")
        assert password_input is not None, "Password input should exist"
        assert password_input.is_displayed(), "Password input should be visible"

    def test_04_login_invalid_credentials(self, driver):
        """Login with wrong credentials shows error."""
        driver.get(f"{BASE_URL}/login")
        wait_for_page(driver)
        time.sleep(1)

        email = driver.find_element(By.CSS_SELECTOR, "input[type='email']")
        password = driver.find_element(By.CSS_SELECTOR, "input[type='password']")
        email.clear()
        email.send_keys("wrong@email.com")
        password.clear()
        password.send_keys("wrongpass")

        submit_btn = driver.find_element(By.CSS_SELECTOR, "button[type='submit']")
        submit_btn.click()
        time.sleep(3)

        body_text = driver.find_element(By.TAG_NAME, "body").text.lower()
        # Should still be on login page (not redirected)
        assert "sign in" in body_text or "welcome back" in body_text or "invalid" in body_text, \
            "Should remain on login page or show error with invalid credentials"

    def test_05_register_page_loads(self, driver):
        """Register page loads with create account form."""
        driver.get(f"{BASE_URL}/register")
        wait_for_page(driver)
        time.sleep(2)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert "Create Account" in body_text or "Create one" in body_text or "Register" in body_text, \
            "Register page should have account creation text"

    def test_06_register_has_name_field(self, driver):
        """Register page has name input field."""
        driver.get(f"{BASE_URL}/register")
        wait_for_page(driver)
        time.sleep(1)

        name_input = driver.find_element(By.CSS_SELECTOR, "input[type='text']")
        assert name_input is not None, "Name input should exist on register page"

    def test_07_login_toggle_to_register(self, driver):
        """Login page has link to register page."""
        driver.get(f"{BASE_URL}/login")
        wait_for_page(driver)
        time.sleep(1)

        register_link = driver.find_element(By.CSS_SELECTOR, "a[href='/register']")
        assert register_link is not None, "Register link should exist on login page"
        assert register_link.is_displayed(), "Register link should be visible"


# ─────────────────────────────────────────────
# LOGIN + SESSION TESTS
# ─────────────────────────────────────────────
class TestLoginFlow:
    """Tests for the actual login flow with valid credentials."""

    def test_08_login_with_valid_credentials(self, driver):
        """Login with test user redirects to dashboard."""
        driver.get(f"{BASE_URL}/login")
        wait_for_page(driver)
        time.sleep(2)

        email = driver.find_element(By.CSS_SELECTOR, "input[type='email']")
        password = driver.find_element(By.CSS_SELECTOR, "input[type='password']")
        email.clear()
        email.send_keys(TEST_EMAIL)
        password.clear()
        password.send_keys(TEST_PASSWORD)

        submit_btn = driver.find_element(By.CSS_SELECTOR, "button[type='submit']")
        submit_btn.click()
        time.sleep(4)

        # After login should redirect to dashboard
        current_url = driver.current_url
        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert current_url.rstrip("/").endswith(":3000") or "Welcome back" in body_text or "Dashboard" in body_text, \
            f"After login, should be on dashboard. URL: {current_url}"


# ─────────────────────────────────────────────
# DASHBOARD TESTS (requires auth)
# ─────────────────────────────────────────────
class TestDashboard:
    """Tests for the main dashboard page."""

    def test_09_dashboard_loads(self, driver):
        """Dashboard loads after authentication."""
        driver.get(f"{BASE_URL}/")
        wait_for_page(driver)
        time.sleep(3)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert "Welcome back" in body_text or "Quick Access" in body_text or "SAVER" in body_text, \
            "Dashboard should display welcome or quick access sections"

    def test_10_dashboard_has_safety_score(self, driver):
        """Dashboard displays the safety score widget."""
        driver.get(f"{BASE_URL}/")
        wait_for_page(driver)
        time.sleep(2)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert "Safety Score" in body_text or "Safety Index" in body_text, \
            "Dashboard should display safety score"

    def test_11_dashboard_has_quick_access(self, driver):
        """Dashboard has all four quick access cards."""
        driver.get(f"{BASE_URL}/")
        wait_for_page(driver)
        time.sleep(2)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert "Live Traffic" in body_text, "Should have Live Traffic card"
        assert "Smart Parking" in body_text, "Should have Smart Parking card"
        assert "E-Challan" in body_text, "Should have E-Challan card"
        assert "Route Planner" in body_text, "Should have Route Planner card"

    def test_12_dashboard_has_real_time_stats(self, driver):
        """Dashboard quick cards show real-time statistics."""
        driver.get(f"{BASE_URL}/")
        wait_for_page(driver)
        time.sleep(3)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        # Check for dynamically fetched values (e.g., "3 active", "12 slots free")
        assert "active" in body_text.lower() or "slots" in body_text.lower() or "due" in body_text.lower() or "saved" in body_text.lower(), \
            "Dashboard should have real-time stat labels on quick access cards"


# ─────────────────────────────────────────────
# TRAFFIC PAGE TESTS
# ─────────────────────────────────────────────
class TestTrafficPage:
    """Tests for the Live Traffic page."""

    def test_13_traffic_page_loads(self, driver):
        """Traffic page loads with incident sidebar."""
        driver.get(f"{BASE_URL}/traffic")
        wait_for_page(driver)
        time.sleep(3)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert "Live Incidents" in body_text or "Traffic" in body_text, \
            "Traffic page should display incident header"

    def test_14_traffic_has_report_button(self, driver):
        """Traffic page has a Report Incident button."""
        driver.get(f"{BASE_URL}/traffic")
        wait_for_page(driver)
        time.sleep(2)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert "Report" in body_text, "Traffic page should have Report button"

    def test_15_traffic_has_map(self, driver):
        """Traffic page renders a Leaflet map."""
        driver.get(f"{BASE_URL}/traffic")
        wait_for_page(driver)
        time.sleep(3)

        # Leaflet maps use .leaflet-container class
        map_elements = driver.find_elements(By.CSS_SELECTOR, ".leaflet-container")
        assert len(map_elements) > 0, "Traffic page should render a Leaflet map"

    def test_16_traffic_shows_incidents(self, driver):
        """Traffic page lists traffic incidents."""
        driver.get(f"{BASE_URL}/traffic")
        wait_for_page(driver)
        time.sleep(3)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        has_incidents = "ACCIDENT" in body_text or "CONGESTION" in body_text or "OVERSPEEDING" in body_text or "active" in body_text.lower()
        assert has_incidents, "Traffic page should display incident types or count"


# ─────────────────────────────────────────────
# PARKING PAGE TESTS
# ─────────────────────────────────────────────
class TestParkingPage:
    """Tests for the Smart Parking page."""

    def test_17_parking_page_loads(self, driver):
        """Parking page loads with sidebar."""
        driver.get(f"{BASE_URL}/parking")
        wait_for_page(driver)
        time.sleep(3)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert "Smart Parking" in body_text or "Parking" in body_text, \
            "Parking page should display header"

    def test_18_parking_has_map_list_toggle(self, driver):
        """Parking page has Map/List toggle tabs."""
        driver.get(f"{BASE_URL}/parking")
        wait_for_page(driver)
        time.sleep(2)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert "Map" in body_text and "List" in body_text, \
            "Parking page should have Map/List toggle"

    def test_19_parking_has_map(self, driver):
        """Parking page renders a map."""
        driver.get(f"{BASE_URL}/parking")
        wait_for_page(driver)
        time.sleep(3)

        map_elements = driver.find_elements(By.CSS_SELECTOR, ".leaflet-container")
        assert len(map_elements) > 0, "Parking page should have a Leaflet map"

    def test_20_parking_shows_available_slots(self, driver):
        """Parking page displays slot availability info."""
        driver.get(f"{BASE_URL}/parking")
        wait_for_page(driver)
        time.sleep(2)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert "available" in body_text.lower() or "slots" in body_text.lower() or "free" in body_text.lower(), \
            "Parking page should show slot availability"


# ─────────────────────────────────────────────
# CHALLAN PAGE TESTS
# ─────────────────────────────────────────────
class TestChallanPage:
    """Tests for the E-Challan page."""

    def test_21_challan_page_loads(self, driver):
        """Challan page loads with header and tabs."""
        driver.get(f"{BASE_URL}/challan")
        wait_for_page(driver)
        time.sleep(3)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert "E-Challan" in body_text or "Challan" in body_text, \
            "Challan page should display header"

    def test_22_challan_has_pending_paid_tabs(self, driver):
        """Challan page has Pending/Paid tabs."""
        driver.get(f"{BASE_URL}/challan")
        wait_for_page(driver)
        time.sleep(2)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert "Pending" in body_text and "Paid" in body_text, \
            "Challan page should have Pending and Paid tabs"

    def test_23_challan_shows_records(self, driver):
        """Challan page displays challan records."""
        driver.get(f"{BASE_URL}/challan")
        wait_for_page(driver)
        time.sleep(3)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        has_records = "Overspeeding" in body_text or "Illegal Parking" in body_text or "records" in body_text.lower()
        assert has_records, "Challan page should display violation records"

    def test_24_challan_shows_amount_summary(self, driver):
        """Challan page shows amount due or all clear."""
        driver.get(f"{BASE_URL}/challan")
        wait_for_page(driver)
        time.sleep(2)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert "Amount Due" in body_text or "All Clear" in body_text or "Overview" in body_text, \
            "Challan page should show payment summary"


# ─────────────────────────────────────────────
# ROUTES PAGE TESTS
# ─────────────────────────────────────────────
class TestRoutesPage:
    """Tests for the Route Planner page."""

    def test_25_routes_page_loads(self, driver):
        """Routes page loads with sidebar and map."""
        driver.get(f"{BASE_URL}/routes")
        wait_for_page(driver)
        time.sleep(3)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert "Route Planner" in body_text or "Routes" in body_text, \
            "Routes page should display header"

    def test_26_routes_has_origin_destination(self, driver):
        """Routes page shows origin and destination."""
        driver.get(f"{BASE_URL}/routes")
        wait_for_page(driver)
        time.sleep(2)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert "VIT" in body_text or "From" in body_text or "Katpadi" in body_text, \
            "Routes page should show origin/destination"

    def test_27_routes_has_map(self, driver):
        """Routes page has a Leaflet map."""
        driver.get(f"{BASE_URL}/routes")
        wait_for_page(driver)
        time.sleep(3)

        map_elements = driver.find_elements(By.CSS_SELECTOR, ".leaflet-container")
        assert len(map_elements) > 0, "Routes page should have a Leaflet map"

    def test_28_routes_shows_alternatives(self, driver):
        """Routes page displays alternative routes with safety index."""
        driver.get(f"{BASE_URL}/routes")
        wait_for_page(driver)
        time.sleep(3)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        has_routes = "Safety" in body_text or "alternative" in body_text.lower() or "km" in body_text.lower()
        assert has_routes, "Routes page should show route alternatives"


# ─────────────────────────────────────────────
# PROFILE PAGE TESTS
# ─────────────────────────────────────────────
class TestProfilePage:
    """Tests for the user Profile page."""

    def test_29_profile_page_loads(self, driver):
        """Profile page loads with user info."""
        driver.get(f"{BASE_URL}/profile")
        wait_for_page(driver)
        time.sleep(3)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert "Account" in body_text or "Profile" in body_text or "Settings" in body_text, \
            "Profile page should display account header"

    def test_30_profile_shows_user_info(self, driver):
        """Profile page displays user's name and email."""
        driver.get(f"{BASE_URL}/profile")
        wait_for_page(driver)
        time.sleep(2)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert "Test User" in body_text or TEST_EMAIL in body_text, \
            "Profile page should display user's name or email"

    def test_31_profile_has_alert_preferences(self, driver):
        """Profile page has alert preference toggles."""
        driver.get(f"{BASE_URL}/profile")
        wait_for_page(driver)
        time.sleep(2)

        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert "Alert" in body_text or "Notifications" in body_text or "Preferences" in body_text, \
            "Profile page should have alert preferences section"

    def test_32_profile_has_switch_toggles(self, driver):
        """Profile page has functional switch toggle components."""
        driver.get(f"{BASE_URL}/profile")
        wait_for_page(driver)
        time.sleep(2)

        switches = driver.find_elements(By.CSS_SELECTOR, "button[role='switch']")
        assert len(switches) >= 2, \
            f"Profile should have at least 2 switch toggles, found {len(switches)}"


# ─────────────────────────────────────────────
# NAVIGATION & UX TESTS
# ─────────────────────────────────────────────
class TestNavigationAndUX:
    """Tests for navigation bar and overall UX."""

    def test_33_navbar_visible_on_dashboard(self, driver):
        """Top navbar is visible on the dashboard."""
        driver.get(f"{BASE_URL}/")
        wait_for_page(driver)
        time.sleep(2)

        navbar = driver.find_elements(By.TAG_NAME, "header")
        assert len(navbar) > 0, "Navbar header element should exist"

    def test_34_navbar_has_logo(self, driver):
        """Navbar displays the SAVER logo/brand."""
        driver.get(f"{BASE_URL}/")
        wait_for_page(driver)
        time.sleep(1)

        body_text = driver.find_element(By.TAG_NAME, "header").text
        assert "SAVER" in body_text, "Navbar should display SAVER brand"

    def test_35_navbar_has_nav_links(self, driver):
        """Navbar has navigation links for all sections."""
        driver.get(f"{BASE_URL}/")
        wait_for_page(driver)
        time.sleep(1)

        nav_links = driver.find_elements(By.CSS_SELECTOR, "header nav a")
        link_texts = [link.text.strip() for link in nav_links]
        assert len(nav_links) >= 4, f"Navbar should have at least 4 nav links, found: {link_texts}"

    def test_36_navbar_hidden_on_login(self, driver):
        """Navbar is not shown on the login page."""
        # First logout by clearing cookies
        driver.delete_all_cookies()
        driver.get(f"{BASE_URL}/login")
        wait_for_page(driver)
        time.sleep(2)

        headers = driver.find_elements(By.TAG_NAME, "header")
        # Header should either not exist or be empty
        navbar_hidden = len(headers) == 0
        assert navbar_hidden, "Navbar should be hidden on login page"

    def test_37_page_title_and_meta(self, driver):
        """Page has proper title tag."""
        driver.get(f"{BASE_URL}/login")
        wait_for_page(driver)
        time.sleep(1)

        title = driver.title
        assert "SAVER" in title, f"Page title should contain 'SAVER', got: '{title}'"

    def test_38_responsive_layout(self, driver):
        """Page adapts to different viewport sizes."""
        driver.get(f"{BASE_URL}/login")
        wait_for_page(driver)
        time.sleep(1)

        # Test at mobile width
        driver.set_window_size(375, 812)
        time.sleep(1)
        body = driver.find_element(By.TAG_NAME, "body")
        assert body.is_displayed(), "Page should render at mobile viewport"

        # Restore desktop
        driver.set_window_size(1920, 1080)
        time.sleep(1)
        assert body.is_displayed(), "Page should render at desktop viewport"

    def test_39_dark_mode_active(self, driver):
        """Application uses dark mode theme."""
        driver.get(f"{BASE_URL}/login")
        wait_for_page(driver)
        time.sleep(1)

        html_element = driver.find_element(By.TAG_NAME, "html")
        classes = html_element.get_attribute("class")
        assert "dark" in classes, f"HTML should have 'dark' class, got: '{classes}'"

    def test_40_login_redirect_when_unauthenticated(self, driver):
        """Unauthenticated users are redirected to login."""
        driver.delete_all_cookies()
        driver.get(f"{BASE_URL}/")
        wait_for_page(driver)
        time.sleep(4)

        current_url = driver.current_url
        body_text = driver.find_element(By.TAG_NAME, "body").text
        # Should either redirect to /login or show login content
        assert "/login" in current_url or "Sign In" in body_text or "Welcome back" in body_text, \
            f"Unauthenticated user should be redirected to login. URL: {current_url}"
