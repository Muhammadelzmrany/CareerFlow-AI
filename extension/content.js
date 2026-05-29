(function () {
  const SKILL_KEYWORDS = [
    "Python",
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "FastAPI",
    "SQL",
    "PostgreSQL",
    "Supabase",
    "Excel",
    "Accounting",
    "Communication",
    "Sales",
    "Marketing",
    "Customer Service",
    "Data Analysis",
    "Power BI",
    "ERP",
    "English",
    "Arabic"
  ];

  function firstText(selectors) {
    for (const selector of selectors) {
      const element = document.querySelector(selector);
      const text = cleanText(element && element.textContent);
      if (text) {
        return text;
      }
    }
    return "";
  }

  function cleanText(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function inferFromTitle() {
    const title = cleanText(document.title);
    if (!title) {
      return { title: "", company: "" };
    }

    const separators = [" | ", " - ", " at "];
    for (const separator of separators) {
      if (title.includes(separator)) {
        const parts = title.split(separator).map(cleanText).filter(Boolean);
        return {
          title: parts[0] || "",
          company: parts[1] || ""
        };
      }
    }

    return { title, company: "" };
  }

  function detectSkills(text) {
    const lowerText = text.toLowerCase();
    return SKILL_KEYWORDS.filter((skill) => lowerText.includes(skill.toLowerCase()));
  }

  function extractJob() {
    const inferred = inferFromTitle();
    const title =
      firstText([
        "h1",
        "[data-testid*='job-title']",
        "[class*='job-title']",
        ".top-card-layout__title",
        ".jobsearch-JobInfoHeader-title"
      ]) || inferred.title;

    const company =
      firstText([
        "[data-testid*='company']",
        "[class*='company']",
        ".topcard__org-name-link",
        ".top-card-layout__card .topcard__flavor",
        ".jobsearch-InlineCompanyRating a"
      ]) || inferred.company;

    const location = firstText([
      "[data-testid*='location']",
      "[class*='location']",
      ".topcard__flavor--bullet",
      ".jobsearch-JobInfoHeader-subtitle div"
    ]);

    const description = firstText([
      "[data-testid='job-description']",
      "[class*='jobs-description']",
      "[class*='job-description']",
      "#jobDescriptionText",
      "article",
      "main"
    ]).slice(0, 5000);

    const combinedText = `${title} ${company} ${location} ${description}`;
    const skills = detectSkills(combinedText);

    return {
      title: title || "Untitled job",
      company: company || "Unknown company",
      location,
      description,
      requirements: description.slice(0, 1200),
      skills,
      work_type: /remote/i.test(combinedText) ? "remote" : "hybrid",
      experience_level: /senior|lead|manager/i.test(combinedText) ? "senior" : "entry",
      salary_min: null,
      salary_max: null,
      source_name: locationHostname(),
      source_url: window.location.href,
      job_quality_score: description.length > 500 ? 85 : 65,
      page_title: document.title
    };
  }

  function locationHostname() {
    try {
      return window.location.hostname.replace(/^www\./, "");
    } catch (_error) {
      return "extension";
    }
  }

  function setInputValue(element, value) {
    if (!element || !value || element.disabled || element.readOnly) {
      return false;
    }

    element.focus();
    element.value = value;
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }

  function fillApplicationForm(profile) {
    const fields = [
      {
        patterns: ["full name", "name"],
        value: profile.fullName || profile.name
      },
      {
        patterns: ["email", "e-mail"],
        value: profile.email
      },
      {
        patterns: ["phone", "mobile", "tel"],
        value: profile.phone
      },
      {
        patterns: ["location", "city", "address"],
        value: profile.location || profile.preferred_location
      },
      {
        patterns: ["linkedin"],
        value: profile.linkedin
      },
      {
        patterns: ["portfolio", "website"],
        value: profile.portfolio
      }
    ];

    let filled = 0;
    const inputs = Array.from(document.querySelectorAll("input, textarea"));

    for (const input of inputs) {
      const descriptor = cleanText(
        [
          input.name,
          input.id,
          input.getAttribute("aria-label"),
          input.getAttribute("placeholder"),
          findLabelText(input)
        ].join(" ")
      ).toLowerCase();

      if (!descriptor) {
        continue;
      }

      const field = fields.find((candidate) =>
        candidate.value && candidate.patterns.some((pattern) => descriptor.includes(pattern))
      );

      if (field && setInputValue(input, field.value)) {
        filled += 1;
      }
    }

    return { filled };
  }

  function findLabelText(input) {
    if (input.id) {
      const label = document.querySelector(`label[for='${CSS.escape(input.id)}']`);
      if (label) {
        return label.textContent || "";
      }
    }

    const parentLabel = input.closest("label");
    return parentLabel ? parentLabel.textContent || "" : "";
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message && message.type === "CAREERFLOW_EXTRACT_JOB") {
      sendResponse({ ok: true, job: extractJob() });
      return true;
    }

    if (message && message.type === "CAREERFLOW_FILL_FORM") {
      sendResponse({ ok: true, result: fillApplicationForm(message.profile || {}) });
      return true;
    }

    return false;
  });
})();
