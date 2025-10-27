export type RootStackParamList = {
  Dashboard: undefined;
  Profile: undefined;
  CourseDetails: { id: string };
  CourseList: { category?: string } | undefined;
  CoursePlaying: { lessonId: string; courseId: string };
  Notifications: undefined;
  Settings: undefined;
  Login: undefined;
  SearchCourse: undefined;
  SubscriptionPlans: undefined;
  BookmarkedCourses: undefined;
};