import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useState, useEffect } from "react";

export function useUserPermission() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then((u) => {
      if (u) setUser(u);
    }).catch(() => {});
  }, []);

  const userEmail = user?.email || null;
  const isAdmin = user?.role === 'admin';

  const { data: permissions = [] } = useQuery({
    queryKey: ['user_permissions'],
    queryFn: () => base44.entities.UserPermission.list(),
    enabled: !!userEmail
  });

  const perm = permissions.find(p => p.user_email === userEmail);
  // Admins bypass all restrictions
  const isRestricted = !isAdmin && (perm?.is_restricted ?? false);

  return {
    user,
    userEmail,
    isAdmin,
    isRestricted,
    allowedScreenIds: perm?.allowed_screen_ids ?? [],
    allowedContentIds: perm?.allowed_content_ids ?? [],
    filterScreens: (screens) => {
      if (!isRestricted) return screens;
      const ids = perm?.allowed_screen_ids || [];
      if (ids.length === 0) return screens;
      return screens.filter(s => ids.includes(s.id));
    },
    filterContents: (contents) => {
      if (!isRestricted) return contents;
      const ids = perm?.allowed_content_ids || [];
      if (ids.length === 0) return contents;
      return contents.filter(c => ids.includes(c.id));
    }
  };
}