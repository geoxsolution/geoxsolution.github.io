"""Import graduate certificates from a CSV spreadsheet into data/certificates.json.

Usage:
    python tools/import_certificates.py
    python tools/import_certificates.py path/to/graduates.csv
"""

import csv
import json
import pathlib
import sys


BASE_URL = "https://geoxsolution.github.io/verify.html?id="
DEFAULT_CSV = pathlib.Path("data/certificates-template.csv")
OUT_JSON = pathlib.Path("data/certificates.json")


def normalize_id(raw_id: str) -> str:
    return "".join(raw_id.strip().upper().split())


def next_auto_id(used_ids: set, year_hint: int = 2026) -> str:
    seq = 1
    while True:
        candidate = f"GEOX-{year_hint}-{seq:03d}"
        if candidate not in used_ids:
            return candidate
        seq += 1


def parse_int(value: str):
    val = (value or "").strip()
    return int(val) if val.isdigit() else None


def import_csv(csv_path: pathlib.Path, out_path: pathlib.Path = OUT_JSON) -> dict:
    if not csv_path.exists():
        raise FileNotFoundError(f"CSV file not found: {csv_path}")

    records = {}
    used_ids = set()

    with csv_path.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for row_num, row in enumerate(reader, start=2):
            name = (row.get("name") or "").strip()
            course = (row.get("course") or "").strip()
            if not name or not course:
                raise ValueError(f"Row {row_num}: 'name' and 'course' are required.")

            raw_id = row.get("id") or ""
            cert_id = normalize_id(raw_id) if raw_id.strip() else next_auto_id(used_ids)
            if cert_id in used_ids:
                raise ValueError(f"Row {row_num}: Duplicate certificate ID '{cert_id}'.")
            used_ids.add(cert_id)

            skills_raw = (row.get("skills") or "").strip()
            skills = [s.strip() for s in skills_raw.split("|") if s.strip()] if skills_raw else []

            record = {
                "id": cert_id,
                "name": name,
                "institution": (row.get("institution") or "").strip(),
                "course": course,
                "batch": (row.get("batch") or "").strip(),
                "duration": (row.get("duration") or "").strip(),
                "issued": (row.get("issued") or "").strip(),
                "issuedYear": parse_int(row.get("issuedYear")),
                "issuedMonth": parse_int(row.get("issuedMonth")),
                "grade": (row.get("grade") or "").strip(),
                "project": (row.get("project") or "").strip(),
                "skills": skills,
                "partner": (row.get("partner") or "").strip(),
                "instructor": (row.get("instructor") or "Md. Yeamun Hasan Soumick").strip(),
                "status": (row.get("status") or "Verified").strip(),
            }
            # Remove None values cleanly so JSON stays compact
            record = {k: v for k, v in record.items() if v is not None}
            records[cert_id] = record

    out_path.write_text(json.dumps(records, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return records


def main():
    csv_path = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_CSV
    records = import_csv(csv_path)
    print(f"Imported {len(records)} certificate(s) -> {OUT_JSON}")
    for cert_id, rec in records.items():
        print(f"  {cert_id} ({rec['name']}) -> {BASE_URL}{cert_id}")


if __name__ == "__main__":
    main()
