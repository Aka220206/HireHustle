"""Isolated illustrative records, created only by Explore Demo."""

from datetime import timedelta


def populate(add, query, today):
    def day(n):
        return today + timedelta(days=n)

    cats = query("categories").all()
    for j, c in enumerate(cats):
        rows = query("topics").filter_by(category=c.id).all()
        for i, r in enumerate(rows[: [11, 3, 0, 7, 2][j]]):
            r.done = True
            r.completed = day(-i)
    for i, name in enumerate(
        "Stripe Google Microsoft Figma Adobe Atlassian Notion Postman PhonePe Razorpay Amazon Swiggy Meesho Airbnb Uber CRED Zomato Flipkart Canva GitHub Apple Visa PayPal Spotify".split()
    ):
        status = (
            ["Interview"] * 3
            + ["Online Assessment"] * 4
            + ["Offer Received"]
            + ["Rejected"] * 2
            + ["Awaiting Response"] * 8
            + ["Applied"] * 6
        )
        a = add(
            "applications",
            name=name,
            status=status[i],
            role=["Software Engineer Intern", "Data Analyst Intern", "Frontend Intern"][
                i % 3
            ],
            date=day(-i),
            source=["Careers page", "LinkedIn"][i % 2],
            deadline=day(i + 1) if i in (4, 6) else None,
            priority="High",
        )
        add("history", application=a.id, name="Applied", date=a.date)
        if i < 18:
            add(
                "history",
                application=a.id,
                name=a.status,
                date=day(-i // 2 + 1 if i else 0),
            )
        if i < 3:
            add(
                "interviews",
                application=a.id,
                name=["Technical round", "HR round", "Coding round"][i],
                time="14:00",
                deadline=day(i * 2 + 1),
                outcome="Scheduled",
            )
        add("xp", name=f"applications-{a.id}", points=15, date=a.date)
    for i, name in enumerate(
        [
            "Solve two sliding window problems",
            "Revise DBMS normalization",
            "Build the login flow",
            "Apply to two internships",
            "Practice my project walkthrough",
        ]
    ):
        add(
            "tasks",
            name=name,
            category=cats[i].id,
            deadline=today,
            estimated=[45, 30, 60, 15, 20][i],
            done=i < 2,
            completed=today if i < 2 else None,
        )
    for i in range(90):
        if i < 7 or i % 5 not in (2, 3):
            add(
                "logs",
                category=cats[i % 4].id,
                name="Practice",
                minutes=30 + 15 * (i * 7 % 9),
                date=day(-i),
            )
    for i, n in enumerate(
        [
            "Two Sum",
            "Valid Parentheses",
            "Merge Intervals",
            "Binary Search",
            "Move Zeroes",
            "Rotate Array",
            "Contains Duplicate",
        ]
    ):
        add(
            "problems",
            topic=4,
            name=n,
            status="Solved",
            difficulty="Medium" if i % 2 else "Easy",
            date=day(-i),
            completed=day(-i),
            minutes=25,
            revision=day(i),
        )
    p = add("projects", name="Campus Connect", status="In progress")
    for i, n in enumerate(["Design", "Database", "UI", "API", "Tests"]):
        add(
            "milestones",
            project=p.id,
            name=n,
            status="Done" if i < 3 else "To do",
            completed=day(-i) if i < 3 else None,
        )
    add(
        "practice",
        topic=query("topics").filter_by(name="Percentages").first().id,
        date=today,
        attempted=20,
        correct=16,
    )
    for badge in [
        "First Step",
        "Hello World",
        "Consistency",
        "Interview Unlocked",
        "Mission Accomplished",
    ]:
        add("badges", name=badge, date=today)
