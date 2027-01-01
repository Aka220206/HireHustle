"""Run against a local test database and a running HireHustle server."""

from playwright.sync_api import sync_playwright
import uuid, os

with sync_playwright() as runner:
    b = runner.chromium.launch(
        executable_path=os.getenv("CHROME") or None, args=["--no-sandbox"]
    )
    p = b.new_page(viewport={"width": 1366, "height": 900})
    p.set_default_timeout(9000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))

    def button(n):
        return p.get_by_role("button", name=n, exact=True).first

    def click(n):
        button(n).click()

    def fill(n, v):
        p.locator('[name="' + n + '"]').first.fill(v)

    def snap(n):
        p.wait_for_timeout(350)
        if os.getenv("SNAPS"):
            p.screenshot(path="../" + n + ".png")
        assert not errors, errors

    p.goto("http://127.0.0.1:5000")
    button("Explore Demo").wait_for()
    snap("landing")
    click("Explore Demo")
    p.get_by_text("Application overview").wait_for()
    snap("dashboard")
    for name in [
        "Applications",
        "My Preparation",
        "Daily Planner",
        "Calendar",
        "Career Roadmap",
        "Projects",
        "Interview Hub",
        "Analytics",
        "Achievements",
        "Profile",
        "Settings",
    ]:
        p.locator("aside a").get_by_text(name, exact=True).click()
        p.wait_for_timeout(220)
        print(name, p.locator("main").inner_text()[:35], errors)
        assert not errors
    click("Theme")
    p.wait_for_selector("html.dark")
    p.set_viewport_size({"width": 390, "height": 844})
    for name in ["Overview", "Applications", "Calendar", "My Preparation", "Analytics"]:
        click("Open navigation")
        p.locator("aside a").get_by_text(name, exact=True).click()
        snap(name)
        assert p.evaluate("document.body.scrollWidth") <= 390, name
    p.set_viewport_size({"width": 1366, "height": 900})
    p.once("dialog", lambda dialog: dialog.accept())
    click("Exit demo")
    click("Start Your Hustle")
    email = uuid.uuid4().hex + "@example.org"
    fill("name", "Trial")
    fill("email", email)
    fill("password", "local-test")
    click("Create account")
    click("I’ve saved it")
    for i in range(4):
        click("Continue")
    click("Open dashboard")
    click("Quick add")
    click("Add application")
    fill("name", "Test company")
    fill("role", "Developer")
    click("Save application")
    p.locator("dialog").wait_for(state="hidden")
    p.locator("aside a").get_by_text("Applications", exact=True).click()
    p.get_by_label("Stage for Test company").select_option("Interview")
    p.wait_for_timeout(500)
    p.reload()
    assert p.get_by_label("Stage for Test company").input_value() == "Interview"
    click("Board")
    assert p.locator(".appcard").count() == 1
    click("Cards")
    assert p.locator(".appcard").count() == 1
    click("Quick add")
    click("Add interview")
    p.locator("dialog select[name=application]").select_option(index=1)
    fill("name", "Technical round")
    fill("time", "11:15")
    click("Save interview")
    p.locator("dialog").wait_for(state="hidden")
    p.locator("aside a").get_by_text("Calendar", exact=True).click()
    p.locator(".fc-event").filter(has_text="Technical round").first.wait_for()
    click("Quick add")
    click("Add problem")
    fill("name", "Two Sum")
    p.locator("dialog select[name=topic]").select_option(label="Arrays")
    p.locator("dialog select[name=status]").select_option("Solved")
    click("Save problem")
    p.locator("dialog").wait_for(state="hidden")
    click("Quick add")
    click("Add project")
    fill("name", "Prototype")
    click("Save project")
    p.locator("dialog").wait_for(state="hidden")
    p.locator("aside a").get_by_text("Projects", exact=True).click()
    click("Toggle Research")
    p.get_by_text("Prototype · 11%").wait_for()
    p.set_viewport_size({"width": 390, "height": 844})
    click("Quick add")
    click("Add task")
    fill("name", "Read about stacks")
    click("Save task")
    p.locator("dialog").wait_for(state="hidden")
    click("Open navigation")
    p.locator("aside a").get_by_text("Overview", exact=True).click()
    p.get_by_text("Read about stacks").wait_for()
    p.set_viewport_size({"width": 1366, "height": 900})
    click("Log out")
    click("Log in")
    fill("email", email)
    fill("password", "local-test")
    p.locator("dialog button.primary").click()
    p.get_by_text("Application overview").wait_for()
    assert not errors, errors
    print("Browser flows passed")
    b.close()
