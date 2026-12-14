"""Exercise the built teacher edition offline. Run after node site/build.mjs."""
import argparse
import json
import re
from pathlib import Path
from urllib.parse import unquote_plus

from playwright.sync_api import Page, expect, sync_playwright


SITE = Path(__file__).resolve().parents[1]
URL = (SITE.parent / "index.html").as_uri()
SOURCE = json.loads((SITE / "curriculum/official.json").read_text(encoding="utf-8"))
RECORDS = {k["code"]: k for k in SOURCE["standards"]}
GRID = "#finder table tbody tr td:not(:last-child) a"
ELECTIVES = "#finder .track > a"
TABS = "#finder .tabs a"
ROWS = ".row[data-code]"


def check_width(page: Page):
    overflowing = page.evaluate("""() => {
        const selectors = "html, header, #finder, #article, #catalog, dialog[open]";
        return [...document.querySelectorAll(selectors)]
            .filter(e => e.clientWidth && e.scrollWidth > e.clientWidth + 1)
            .map(e => [e.id || e.tagName, e.clientWidth, e.scrollWidth]);
    }""")
    assert not overflowing, (page.viewport_size, unquote_plus(page.url), overflowing)


def home(page: Page):
    page.locator("#nav-s").click()
    expect(page.locator(TABS).first).to_be_visible()
    expect(page.locator("#q")).to_have_value("")


def search(page: Page, term: str):
    field = page.locator("#q")
    field.fill(term)
    field.press("Enter")
    address = unquote_plus(page.url)
    assert not re.search(r"[#?&](q|query)=", address), address
    if term not in RECORDS:
        assert term not in address, address


def codes(page: Page, count: int):
    rows = page.locator(ROWS)
    expect(rows).to_have_count(count)
    return rows.evaluate_all("rows => rows.map(row => row.dataset.code)")


def check_standard(page: Page, code: str):
    article = page.locator("#article")
    expect(article).to_be_visible()
    expect(article).to_contain_text(code)
    expect(article).to_contain_text(RECORDS[code]["statement"])
    number = RECORDS[code]["page"]
    expect(article.locator(f'a[href$="#page={number}"]').first).to_be_visible()


def check_groups(page: Page):
    """Compare every interactive cell against official.json, including document order."""
    assert len(RECORDS) == 257
    expect(page.locator(TABS)).to_have_count(4)
    for tab, school, count in zip(page.locator(TABS).all(),
                                  ("전체", "초등학교", "중학교", "고등학교"), (257, 87, 51, 119)):
        expect(tab).to_contain_text(school)
        expect(tab).to_contain_text(str(count))

    areas = SOURCE["areas"]
    courses = SOURCE["courses"]
    by_area = [(c["grade"], a) for c in courses if len(c["counts"]) > 1 for a in areas]
    by_course = [(c["grade"], c["track"]) for c in courses if len(c["counts"]) == 1]
    assert (len(by_area), len(by_course)) == (36, 9)
    seen = []
    for selector, groups in ((GRID, by_area), (ELECTIVES, by_course)):
        expect(page.locator(selector)).to_have_count(len(groups))
        for i, (grade, domain) in enumerate(groups):
            expected = [code for code, k in RECORDS.items()
                        if (k["grade"], k["domain"]) == (grade, domain)]
            cell = page.locator(selector).nth(i)
            expect(cell).to_contain_text(re.compile(rf"(^|\D){len(expected)}\s*개?\s*$"))
            cell.click()
            actual = codes(page, len(expected))
            assert actual == expected, (grade, domain, actual, expected)
            seen.extend(actual)
            home(page)
    assert len(seen) == len(set(seen)) == len(RECORDS)
    assert set(seen) == RECORDS.keys()

    for tab, rows, subjects in [(1, 3, 0), (2, 1, 0), (3, 2, 9)]:
        page.locator(TABS).nth(tab).click()
        expect(page.locator(GRID)).to_have_count(6 * rows)
        expect(page.locator(ELECTIVES)).to_have_count(subjects)
    home(page)
    page.locator("#finder thead a").filter(has_text="문학").click()
    assert all(RECORDS[c]["domain"] == "문학" for c in codes(page, 29))
    home(page)
    page.locator(ELECTIVES).nth(2).click()
    assert all(RECORDS[c]["grade"] == "문학" for c in codes(page, 12))
    print("Verified 36 grade/area cells, 9 electives and 257 distinct standards.")


def check_search(page: Page):
    home(page)
    page.locator("#finder thead a").filter(has_text="읽기").click()
    reading = codes(page, 29)
    search(page, "요약")
    assert codes(page, 2) == ["6국02-01", "9국02-02"]
    page.locator("#clear").click()
    assert codes(page, 29) == reading
    search(page, "4국01-01")
    codes(page, 0)
    expect(page.locator("#compare")).not_to_be_visible()
    page.get_by_text("전체에서 다시 찾기", exact=False).first.click()
    assert codes(page, 1) == ["4국01-01"]

    for term, start, count in [("초5 읽기", "6국02-", 5), ("중2 매체", "9국06-", 6),
                               ("고1 공통국어 1 읽기", "10공국1-02-", 2),
                               ("고2 문학 과목", "12문학", 12), ("고3 독서와 작문", "12독작", 15)]:
        home(page)
        search(page, term)
        assert all(c.startswith(start) for c in codes(page, count))
    for term, code in [("10공국10201", "10공국1-02-01"), ("[6국02-01]", "6국02-01"),
                       ("6국0201", "6국02-01")]:
        home(page)
        search(page, term)
        assert codes(page, 1) == [code]
        check_standard(page, code)
    assert RECORDS["6국02-01"]["explanation"] in page.locator("#article").inner_text()
    page.locator("#compare").click()
    expect(page.locator("#modal")).to_be_visible()
    expect(page.locator("#modal")).to_contain_text("9국02-02")
    page.locator("#partner").select_option("4국02-02")
    expect(page.locator("#modal")).to_contain_text(RECORDS["4국02-02"]["statement"])
    page.keyboard.press("Escape")
    expect(page.locator("#modal")).not_to_be_visible()
    page.locator('#article a[href^="#D3"]').first.click()
    expect(page.locator("#article")).to_contain_text("글의 구조와 요지 찾기")
    page.go_back()
    check_standard(page, "6국02-01")
    expect(page.locator("#q")).to_have_value("6국0201")
    page.goto(URL + "#6국02-05")
    check_standard(page, "6국02-05")
    assert re.search(r"개별 해설[^.\n]*(없|미수록)", page.locator("#article").inner_text())
    print("Verified search, scope recovery, official text, comparison and skill navigation.")


def check_routes(page: Page):
    page.locator("#nav-f").click()
    expect(page.locator("#tile-D3")).to_be_visible()
    page.goto(URL + "#D3")
    expect(page.locator("#article")).to_contain_text("글의 구조와 요지 찾기")
    for route, code in [("6국02-01", "6국02-01"), ("item=k/4국04-04", "4국04-04"),
                        ("view=skills&skill=D3&code=6국02-01", "6국02-01")]:
        page.goto(URL + "#" + route)
        check_standard(page, code)
    page.goto(URL + "#standards")
    expect(page.locator(GRID)).to_have_count(36)


def check_mobile(page: Page):
    page.set_viewport_size({"width": 390, "height": 844})
    home(page)
    page.locator("#finder .mobile .tilegrid a:visible").filter(has_text="읽기").nth(2).click()
    assert codes(page, 5) == [f"6국02-0{n}" for n in range(1, 6)]
    expect(page.locator("#compare")).not_to_be_visible()
    page.locator(ROWS).last.click()
    check_standard(page, "6국02-05")
    page.locator("#back").click()
    expect(page.locator(ROWS).last).to_be_focused()
    home(page)
    page.get_by_text("전체 목록", exact=False).first.click()
    codes(page, 257)
    row = page.locator(ROWS).nth(180)
    row.scroll_into_view_if_needed()
    row.focus()
    top = row.evaluate("e => e.getBoundingClientRect().top")
    code = row.get_attribute("data-code")
    page.keyboard.press("Enter")
    check_standard(page, code)
    page.go_back()
    expect(row).to_be_focused()
    assert abs(row.evaluate("e => e.getBoundingClientRect().top") - top) < 5
    print("Verified mobile list, keyboard selection and focus/scroll restoration.")


def check_sizes(page: Page, screenshots: bool):
    def capture(name: str):
        if screenshots:
            (SITE / "qa").mkdir(exist_ok=True)
            page.screenshot(path=SITE / "qa" / f"standards-{name}.png", full_page=True)

    for w in (320, 360, 390, 640, 740, 741, 768, 850, 851, 960, 1024, 1280, 1440):
        page.set_viewport_size({"width": w, "height": 844 if w < 1000 else 960})
        page.locator(".brand").click()
        expect(page.locator("#intro-book")).to_be_visible()
        check_width(page)
        for school, code, skill in [("primary", "6국02-01", "D3"), ("middle", "9국02-06", "F3"),
                                    ("high", "10공국1-02-01", "G1")]:
            page.locator(f'[data-sample="{school}"]').click()
            expect(page.locator(".sample-left")).to_have_attribute("href", "#" + code)
            expect(page.locator(".sample-right")).to_have_attribute("href", f"#{skill}?school={school}")
            check_width(page)
            if w in (320, 390, 1440):
                page.mouse.move(0, 0)
                capture(f"intro-{school}-{w}")
            assert page.locator("#intro-book a").evaluate_all("""links => links.every(link => {
                const copy = link.querySelector('.book-copy').getBoundingClientRect();
                const cta = link.querySelector('.read-page').getBoundingClientRect();
                return copy.bottom <= cta.top + 1 && cta.bottom <= link.getBoundingClientRect().bottom + 1;
            })"""), (w, school)
        home(page)
        check_width(page)
        if w in (390, 1440):
            page.mouse.move(0, 0)
            capture(f"home-{w}")
        page.locator(TABS).last.click()
        expect(page.locator(ELECTIVES)).to_have_count(9)
        check_width(page)
        page.locator(ELECTIVES).nth(6).click()
        codes(page, 7)
        check_width(page)
        page.locator(ROWS).first.click()
        check_standard(page, "12독토01-01")
        check_width(page)
        page.locator("#compare").click()
        expect(page.locator("#modal")).to_be_visible()
        check_width(page)
        page.keyboard.press("Escape")
        if screenshots and w in (390, 1440):
            home(page)
            search(page, "초5 읽기")
            codes(page, 5)
            page.locator(ROWS).first.click()
            check_standard(page, "6국02-01")
            page.mouse.move(0, 0)
            capture(f"detail-{w}")
    print("Verified layout at 13 widths from 320 to 1440 pixels.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--screenshots", action="store_true", help="Save selected views to site/qa")
    args = parser.parse_args()
    with sync_playwright() as engine:
        browser = engine.chromium.launch(channel="msedge", headless=True)
        try:
            page = browser.new_page(viewport={"width": 1440, "height": 960}, offline=True)
            page.set_default_timeout(5000)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(URL)
            home(page)
            check_groups(page)
            check_search(page)
            check_routes(page)
            check_mobile(page)
            check_sizes(page, args.screenshots)
            assert not errors, errors
        finally:
            browser.close()


if __name__ == "__main__":
    main()
