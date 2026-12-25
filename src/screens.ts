/**
 * What the phone beside a page shows (src/components/Phone.tsx): for each page the simulator's screen
 * at its top, then the screens of its sections, by the ids of their headings. A section without one
 * keeps the screen of the section it is in, or else the page's.
 *
 * The screens are those of fidelity/screens/ in the simulator's repository. `bun run screens` checks
 * that each one opens.
 */
export const SCREENS: Record<string, {top: string; sections?: Record<string, string>}> = {
  'getting-started': {
    top: 'home',
    sections: {
      'sign-in': 'settings',
      tigersync: 'settings-sync',
      permissions: 'settings-permissions',
      'server-status': 'settings-about-others',
      'auto-sign-in': 'browser-refused',
      'sign-out': 'settings-sign-out',
      'delete-account': 'settings-about-others',
      report: 'settings-about-others',
    },
  },
  tips: {
    top: 'home',
    sections: {
      flip: 'library',
      'app-icon': 'library',
      controls: 'library',
      scan: 'class-table-home-tab-menu',
      settings: 'settings',
      'class-table': 'class-table',
      switch: 'class-table-classmate',
      'time-slider': 'home-slider',
      'edit-course': 'class-table-course-menu',
      copy: 'course-copied',
      clubs: 'clubs',
      'empty-classroom': 'empty-classrooms',
      export: 'class-table-menu',
      assignments: 'home-all',
      swipe: 'home-swipe-ignore',
      'common-courses': 'course-member',
      archives: 'course-archive',
      mail: 'mail',
      'undo-send': 'mail-compose',
      'read-all': 'mail-unread-menu',
      personal: 'settings',
      'search-settings': 'settings-search-results',
      tabs: 'settings-tabs',
    },
  },
  home: {
    top: 'home',
    sections: {
      scrub: 'home-slider',
      assignments: 'home-all',
      shortcuts: 'home-edit-done',
      sections: 'home-edit-add',
      edit: 'home-edit',
      'long-press': 'class-table-home-tab-menu',
      settings: 'settings-home',
    },
  },
  'class-table': {
    top: 'class-table',
    sections: {
      changes: 'course-changed',
      course: 'course',
      edit: 'class-table-course-menu',
      'ignore-assignments': 'class-table-course-ignored-menu',
      delete: 'class-table-course-delete',
      add: 'add-course',
      filters: 'add-course-filters',
      switch: 'class-table-tab-menu',
      clubs: 'clubs-activity',
      export: 'class-table-menu',
      reset: 'class-table-reset',
      settings: 'class-table-settings',
    },
  },
  assignments: {
    top: 'home-all',
    sections: {
      'special-cases': 'course-home-group',
      'assignment-page': 'course-home-assignment',
      marks: 'home-swipe-ignore',
      'ignore-course': 'class-table-course-menu',
      reminders: 'settings-assignment-reminders',
      'course-pages': 'course-os',
      announcements: 'course-announcements',
      materials: 'course-files',
      'file-viewer': 'course-archive',
      'course-grades': 'course-grades',
      members: 'course-members',
      forums: 'course-forum',
      summary: 'course-summary',
      'open-in-moodle': 'settings-moodle',
    },
  },
  calendar: {
    top: 'calendar',
    sections: {
      browse: 'calendar-day',
      'open-assignment': 'course-home-assignment',
      holidays: 'calendar-holiday',
      'still-have-class': 'calendar-holiday-on',
      export: 'class-table-menu',
    },
  },
  scores: {
    top: 'scores',
    sections: {
      terms: 'scores-expanded',
      trend: 'scores-picked',
      provisional: 'scores-term',
      courses: 'scores-expanded',
      'course-detail': 'scores-course',
      tab: 'settings-tabs',
    },
  },
  // Not its own screens: they show a button the wiki leaves out.
  'course-evaluation': {top: 'more'},
  bulletins: {
    top: 'announcements',
    sections: {
      'ai-written': 'announcements-detail',
      read: 'announcements-detail',
      categories: 'announcements',
      search: 'announcements-search-results',
      unread: 'announcements-unread',
      'mark-read': 'announcements-swipe',
      notifications: 'settings-bulletin-push',
    },
  },
  mail: {
    top: 'mail',
    sections: {
      folders: 'mail-all',
      unread: 'mail-unread',
      search: 'mail-search-results',
      images: 'mail-message',
      attachments: 'mail-attachment',
      view: 'mail-message-larger',
      warnings: 'mail-warning',
      compose: 'mail-compose',
      reply: 'mail-message-reply-menu',
      attach: 'mail-compose-end',
      drafts: 'mail-drafts',
      'display-name': 'settings-mail',
      organize: 'mail-swipe-actions',
      delete: 'mail-trash',
      notifications: 'settings-mail-notifications',
      mute: 'settings-mail-rule',
      storage: 'settings-mail',
      'sign-out': 'settings-sign-out-mail',
    },
  },
  library: {
    top: 'library',
    sections: {'sign-in': 'library-sign-in', 'sign-out': 'library-sign-out'},
  },
  'empty-classrooms': {
    top: 'empty-classrooms',
    sections: {
      find: 'empty-classrooms-period',
      buildings: 'empty-classrooms-building',
      read: 'empty-classrooms-room',
      'no-data': 'empty-classrooms-weekend',
    },
  },
  'information-system': {
    top: 'information-system',
    sections: {
      categories: 'information-system-category',
      search: 'information-system-search',
      tab: 'settings-tabs',
      'sign-in': 'browser',
      'sign-in-failed': 'browser-refused',
      browser: 'browser',
      'address-bar': 'browser-address',
      zoom: 'browser-zoomed',
      dark: 'browser-dark',
      'find-in-page': 'browser-find-results',
      print: 'browser-more',
      downloads: 'browser-downloads',
      viewer: 'course-archive',
      outside: 'browser',
      privacy: 'settings-browser',
      certificate: 'browser-certificate',
    },
  },
  clubs: {
    top: 'clubs',
    sections: {
      read: 'class-table',
      overlap: 'clubs-activity',
      colors: 'clubs-list-color',
      ignore: 'clubs-menu',
      where: 'home',
    },
  },
  'class-table-sharing': {
    top: 'class-table-export',
    sections: {
      tat: 'class-table-export-tat',
      import: 'class-table-scan',
      copy: 'class-table-classmate',
      'or-pen-pal': 'class-table-share',
      manage: 'class-table-list',
      image: 'class-table-menu',
    },
  },
  'pen-pals': {
    top: 'class-table-pen-pal',
    sections: {
      before: 'settings-sync',
      pair: 'class-table-share',
      allow: 'class-table-list-pen-pal',
      view: 'class-table-pen-pal',
      nickname: 'class-table-list-rename',
      pause: 'settings-sync',
      remove: 'class-table-pen-pal-end',
    },
  },
  notifications: {
    top: 'settings-permissions',
    sections: {
      assignments: 'settings-assignment-reminders',
      bulletins: 'settings-bulletin-push',
      mail: 'settings-mail-notifications',
      'mail-mute': 'settings-mail-rule',
      'live-activities': 'settings-live-activity',
      moodle: 'settings-moodle-notifications',
      server: 'settings-sync-end',
    },
  },
  tigersync: {
    top: 'settings-sync',
    sections: {
      status: 'settings-sync-end',
      leave: 'settings-sign-out',
      'delete-account': 'settings-about-others',
    },
  },
  customization: {
    top: 'settings',
    sections: {
      'tab-bar': 'settings-tabs',
      accent: 'settings-accent',
      gradient: 'settings-accent-gradient',
      style: 'settings-preset-menu',
      theme: 'settings-theme-menu',
      'app-icon': 'settings-app-icon',
      'text-size': 'settings-class-table-size',
      'course-colors': 'class-table-color',
      sync: 'settings-sync',
    },
  },
};

/** The screen of a page's section, given the headings it is under, innermost first. */
export function screenOf(page: string, headings: (string | undefined)[]): string | undefined {
  const screens = SCREENS[page];
  const id = headings.find((id) => id && screens?.sections?.[id]);
  return id ? screens?.sections?.[id] : screens?.top;
}
