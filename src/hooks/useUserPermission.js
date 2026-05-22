import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useState, useEffect } from "react";

export function useUserPermission() {
  const [userEmail, setUserEmail] = useState(null);

  useEffect(() => {
    base44.auth.me().then((u) => {
      if (u) setUserEmail(u.email);
    }).catch(() => {});
  }, []);

  const { data: permissions = [] } = useQuery({
    queryKey: ['user_permissions'],
    queryFn: () => base44.entities.UserPermission.list(),
    enabled: !!userEmail
  });

  const perm = permissions.find(p => p.user_email === userEmail);

  return {
    isRestricted: perm?.is_restricted ?? false,
    allowedScreenIds: perm?.allowed_screen_ids ?? [],
    allowedContentIds: perm?.allowed_content_ids ?? [],
    filterScreens: (screens) => {
      if (!perm?.is_restricted) return screens;
      const ids = perm.allowed_screen_ids || [];
      if (ids.length === 0) return screens;
      return screens.filter(s => ids.includes(s.id));
    },
    filterContents: (contents) => {
      if (!perm?.is_restricted) return contents;
      const ids = perm.allowed_content_ids || [];
      if (ids.length === 0) return contents;
      return contents.filter(c => ids.includes(c.id));
    }
  };
}