import { getCategories, getSettings } from "@/services/catalog";
import { HeaderClient } from "./header-client";

/** Server wrapper: categories and announcement come from the cached catalog. */
export async function Header() {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  return (
    <>
      {settings.announcement.enabled && settings.announcement.text && (
        <div className="bg-primary text-primary-foreground">
          <div className="container-page flex h-9 items-center justify-center text-center text-xs">
            {settings.announcement.link ? (
              <a href={settings.announcement.link} className="hover:underline underline-offset-4">
                {settings.announcement.text}
              </a>
            ) : (
              settings.announcement.text
            )}
          </div>
        </div>
      )}
      <HeaderClient
        storeName={settings.storeName}
        logoUrl={settings.logo?.url}
        categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
      />
    </>
  );
}
