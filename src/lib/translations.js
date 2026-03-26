export const translations = {
    'zh-TW': {
        // Common
        'back': '返回',
        'save': '儲存變更',
        'syncing': '同步中...',
        'synced': '同步成功',
        'failed': '同步失敗',
        'kcal': '千卡',
        'min': '分鐘',
        'sets': '組數',
        'kg': '公斤',
        'cm': '公分',

        // Dashboard
        'dashboard.today_momentum': '今日動能',
        'dashboard.greeting': '安靜、專注。',
        'dashboard.goal_base': '目標燃燒',
        'dashboard.start_workout': '啟動深度訓練',
        'dashboard.energy_burn': '能量燃燒',
        'dashboard.focus_duration': '專注時長',
        'dashboard.completed_sets': '完成組數',
        'dashboard.intro': '情緒在空間中緩慢消散',

        // Profile
        'profile.member_since': '加入時間',
        'profile.level': '等級 1 空間領航員',
        'profile.accumulated': '累計動能',
        'profile.metrics_title': '生理態勢',
        'profile.settings_btn': '系統偏好設定',
        'profile.settings_desc': '身高、體重、能量目標與語系',
        'profile.signout': '中斷設備連線',
        'profile.update_avatar': '更新載體',
        'profile.remove_avatar': '移除載體',

        // Settings
        'settings.title': '系統偏好與指標',
        'settings.env': '環境設定',
        'settings.lang': '介面語言',
        'settings.units': '計量單位',
        'settings.bio': '生理數據',
        'settings.gender': '性別',
        'settings.birthday': '生日',
        'settings.height': '身高',
        'settings.weight': '體重',
        'settings.activity': '活動強度',
        'settings.daily_goal': '每日熱量目標',
        'settings.goal_desc': '您可以手動輸入您的每日消耗目標',
        'settings.recom': '建議數值',
        'settings.tdee_label': '建議攝取 (TDEE)',
        'settings.bmr_label': '基礎代謝 (BMR)',

        // Workout
        'workout.focus': '當前專注',
        'workout.record_title': '動作紀錄',
        'workout.exercise_label': '動作名稱',
        'workout.exercise_placeholder': '如：啞鈴臥推',
        'workout.tag_label': '部位標籤',
        'workout.weight_label': '重量 (kg)',
        'workout.reps_label': '次數',
        'workout.save_btn': '記錄殘留',
        'workout.save_success': '已記錄殘留',

        // Gender Options
        'gender.male': '男性',
        'gender.female': '女性',
        'gender.other': '其他',

        // Activity Levels
        'activity.sedentary': '久坐型 / 缺乏運動',
        'activity.light': '輕量活動 (1-3天/週)',
        'activity.moderate': '中等活動 (3-5天/週)',
        'activity.active': '積極運動 (6-7天/週)',

        // Success Messenger
        'msg.sync_success': '設定已成功同步至星際雲端',
        'msg.sync_failed': '同步失敗：',
        'msg.avatar_syncing': '正在優化視覺載體...',
        'msg.avatar_success': '載體同步成功',
    },
    'en': {
        // Common
        'back': 'Back',
        'save': 'Save Changes',
        'syncing': 'Syncing...',
        'synced': 'Synced',
        'failed': 'Failed',
        'kcal': 'KCAL',
        'min': 'MIN',
        'sets': 'SETS',
        'kg': 'KG',
        'cm': 'CM',

        // Dashboard
        'dashboard.today_momentum': 'TODAY',
        'dashboard.greeting': 'Quiet, Focus.',
        'dashboard.goal_base': 'Goal Base',
        'dashboard.start_workout': 'Start Workout',
        'dashboard.energy_burn': 'Energy Burn',
        'dashboard.focus_duration': 'Focus Duration',
        'dashboard.completed_sets': 'Completed Sets',
        'dashboard.intro': 'Emotions slowly dissipate in space',

        // Profile
        'profile.member_since': 'MEMBER SINCE',
        'profile.level': 'Level 1 SPACE PILOT',
        'profile.accumulated': 'Accumulated',
        'profile.metrics_title': 'Metrics',
        'profile.settings_btn': 'System Settings',
        'profile.settings_desc': 'Height, Weight, Goals & Language',
        'profile.signout': 'Sign Out',
        'profile.update_avatar': 'Update',
        'profile.remove_avatar': 'Remove',

        // Settings
        'settings.title': 'Preferences & Metrics',
        'settings.env': 'Environment',
        'settings.lang': 'Language',
        'settings.units': 'Units',
        'settings.bio': 'Biology',
        'settings.gender': 'Gender',
        'settings.birthday': 'Birthday',
        'settings.height': 'Height',
        'settings.weight': 'Weight',
        'settings.activity': 'Activity',
        'settings.daily_goal': 'Daily Goal',
        'settings.goal_desc': 'You can manually enter your target.',
        'settings.recom': 'RECOM.',
        'settings.tdee_label': 'Suggested (TDEE)',
        'settings.bmr_label': 'Base (BMR)',

        // Workout
        'workout.focus': 'CURRENT FOCUS',
        'workout.record_title': 'RECORD',
        'workout.exercise_label': 'Exercise',
        'workout.exercise_placeholder': 'e.g. Bench Press',
        'workout.tag_label': 'Body Part',
        'workout.weight_label': 'Weight (kg)',
        'workout.reps_label': 'Reps',
        'workout.save_btn': 'Record Set',
        'workout.save_success': 'Recorded',

        // Gender Options
        'gender.male': 'Male',
        'gender.female': 'Female',
        'gender.other': 'Other',

        // Activity Levels
        'activity.sedentary': 'Sedentary',
        'activity.light': 'Light (1-3 days/week)',
        'activity.moderate': 'Moderate (3-5 days/week)',
        'activity.active': 'Active (6-7 days/week)',

        // Success Messenger
        'msg.sync_success': 'Settings synced successfully',
        'msg.sync_failed': 'Sync failed: ',
        'msg.avatar_syncing': 'Optimizing avatar...',
        'msg.avatar_success': 'Avatar synced',
    }
};

export const t = (key, lang = 'zh-TW') => {
    return translations[lang]?.[key] || key;
};
