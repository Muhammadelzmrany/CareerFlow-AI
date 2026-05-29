# User Flow

```text
Login
  -> Onboarding
    -> Upload CV
      -> Parse CV
        -> Score CV
          -> Recommend Career Path
            -> Browse Jobs
              -> Match Job
                -> Gap Analysis
                  -> Generate Tailored CV PDF
                    -> Save Application
```

## First Screen After Login

If the user has no profile, route to onboarding.

If the user has a profile but no parsed CV, route to upload CV.

If the user has a parsed CV, route to dashboard.
