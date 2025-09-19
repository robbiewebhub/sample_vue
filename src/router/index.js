import { createWebHistory, createRouter } from 'vue-router';
import Dashboard from '../pages/Dashboard.vue';
import PagesList from '../pages/Pages/PagesList.vue';
import PagesEdit from '../pages/Pages/PagesEdit.vue';
import EmailTemplatesList from '../pages/EmailTemplates/EmailTemplatesList.vue';
import EmailTemplatesEdit from '../pages/EmailTemplates/EmailTemplatesEdit.vue';
import UsersList from '../pages/Users/UsersList.vue';
import UserEdit from '../pages/Users/UserEdit.vue';
import ProfessionsList from '../pages/Professions/ProfessionsList.vue';
import FiltersList from "@/pages/Filters/FiltersList.vue";
import EventCalendarList from "@/pages/EventsCalendar/EventCalendarList.vue";
import EventCalendarEdit from "@/pages/EventsCalendar/EventCalendarEdit.vue";
import AnatomyList from "@/pages/Anatomy/AnatomyList.vue";
import AnatomyInfo from "@/pages/Anatomy/AnatomyInfo.vue";
import AnatomyPageContent from "@/pages/Anatomy/AnatomyPageContent.vue";
import ArticlesList from "@/pages/Articles/ArticlesList.vue";
import ArticlesInfo from "@/pages/Articles/ArticlesInfo.vue";
import CasesList from "@/pages/Cases/CasesList.vue";
import CasesInfo from "@/pages/Cases/CasesInfo.vue";
import MaterialLibraryList from "@/pages/MaterialLibrary/MaterialLibraryList.vue";
import MaterialLibraryInfo from "@/pages/MaterialLibrary/MaterialLibraryInfo.vue";
import CoursesList from "@/pages/Courses/CoursesList.vue";
import CoursesInfo from "@/pages/Courses/CoursesInfo.vue";
import FlashCardsInfo from "@/pages/FlashCards/FlashCardsInfo.vue";
import FlashCardsList from "@/pages/FlashCards/FlashCardsList.vue";
import QuizesInfo from "@/pages/Quizes/QuizesInfo.vue";
import QuizesList from "@/pages/Quizes/QuizesList.vue";
import ForumsList from "@/pages/Forums/ForumsList.vue";
import ForumsInfo from "@/pages/Forums/ForumsInfo.vue";
import ThreadsInfo from "@/pages/Forums/ThreadsInfo.vue";
import ReportsList from "@/pages/Reports/ReportsList.vue";
import SubscriptionPlansList from '../pages/SubscriptionPlans/SubscriptionPlansList.vue';
import SubscriptionPlansEdit from '../pages/SubscriptionPlans/SubscriptionPlansEdit.vue';
import ContactUsList from '../pages/ContactUs/ContactUsList.vue';
import SettingsGlobal from '@/pages/Settings/SettingsGlobal.vue';
import YouTubeInfo from '@/pages/Youtube/YoutubeInfo.vue';
import YouTubeList from '@/pages/Youtube/YoutubeList.vue';
import reportedVideosList from "@/pages/Youtube/reportedVideosList.vue"
import reportedVideoInfo from "@/pages/Youtube/reportedVideoInfo.vue"
import PaymentsList from '@/pages/Payments/PaymentList.vue';

const prefix = '/admin';

const routes = [
    {
        path: prefix + '/',
        name: 'Home',
        component: Dashboard
    }, {
        path: prefix + '/email-templates',
        name: 'Email Templates',
        component: EmailTemplatesList,
    }, {
        path: prefix + '/email-templates/new',
        name: 'New Email Template',
        component: EmailTemplatesEdit,
    }, {
        path: prefix + '/email-templates/:id',
        name: 'Edit Email Template',
        component: EmailTemplatesEdit,
    }, {
        path: prefix + '/pages',
        name: 'Pages',
        component: PagesList
    }, {
        path: prefix + '/pages/new',
        name: 'New Page',
        component: PagesEdit
    }, {
        path: prefix + '/pages/:id',
        name: 'Page Edit',
        component: PagesEdit
    }, {
        path: prefix + '/users',
        name: 'Users',
        component: UsersList
    }, {
        path: prefix + '/users/:id',
        name: 'User edit',
        component: UserEdit
    }, {
        path: prefix + '/professions',
        name: 'Professions',
        component: ProfessionsList
    }, {
        path: prefix + '/filters/:type',
        name: 'Filters',
        component: FiltersList
    }, {
        path: prefix + '/events-calendar',
        name: 'Events',
        component: EventCalendarList
    }, {
        path: prefix + '/calendar-event/:id?',
        name: 'Events Edit',
        component: EventCalendarEdit
    },
    {
        path: prefix + '/anatomy/page-content',
        name: 'Anatomy Page Content',
        component: AnatomyPageContent
    },
    {
        path: prefix + '/anatomy/:type',
        name: 'Anatomy',
        component: AnatomyList
    },
    {
        path: prefix + '/anatomy-approve/:type/:id',
        name: 'Anatomy Approve',
        component: AnatomyInfo
    },
    {
        path: prefix + '/articles/:type?',
        name: 'Articles List',
        component: ArticlesList
    },
    {
        path: prefix + '/articles/moderation/:id',
        name: 'Articles Info',
        component: ArticlesInfo
    },

    {
        path: prefix + '/casses/:type?',
        name: 'Cases List',
        component: CasesList
    },
    {
        path: prefix + '/casses/moderation/:id',
        name: 'Cases Info',
        component: CasesInfo
    },
    {
        path: prefix + '/material-library/:type?',
        name: 'Materials List',
        component: MaterialLibraryList
    },
    {
        path: prefix + '/material-library/moderation/:id',
        name: 'Materials Info',
        component: MaterialLibraryInfo
    },
    {
        path: prefix + '/courses/:type?',
        name: 'Courses List',
        component: CoursesList
    },
    {
        path: prefix + '/courses/moderation/:id',
        name: 'Courses Info',
        component: CoursesInfo
    },
    {
        path: prefix + '/flash-cards/:type?',
        name: 'FlashCards List',
        component: FlashCardsList
    },
    {
        path: prefix + '/flash-cards/moderation/:id',
        name: 'FlashCards Info',
        component: FlashCardsInfo
    },
    {
    path: prefix + '/payments',
    name: 'Payments List',
    component: PaymentsList
},
    {
        path: prefix + '/quizzes/:type?',
        name: 'Quiz List',
        component: QuizesList
    },
    {
        path: prefix + '/quizzes/moderation/:id',
        name: 'Quiz Info',
        component: QuizesInfo
    },
    {
        path: prefix + '/forums/:type?',
        name: 'Forums List',
        component: ForumsList
    },
    {
        path: prefix + '/forums/moderation/:id',
        name: 'Forums Info',
        component: ForumsInfo
    },
    {
        path: prefix + '/forums/threads/:id',
        name: 'Threads Info',
        component: ThreadsInfo
    },
    {
        path: prefix + '/reports',
        name: 'Reports List',
        component: ReportsList
    },
    {
        path: prefix + '/subscriptions',
        name: 'Subscriptions List',
        component: SubscriptionPlansList
    },
    {
        path: prefix + '/subscriptions/:id',
        name: 'Subscriptions Edit',
        component: SubscriptionPlansEdit
    },
    {
        path: prefix + '/subscriptions/new',
        name: 'Subscriptions Create',
        component: SubscriptionPlansEdit
    },
    {
        path: prefix + '/contact-us',
        name: 'Contact us',
        component: ContactUsList
    },
    {
        path: prefix + '/settings',
        name: 'Settings',
        component: SettingsGlobal
    },
    {
        path: prefix + '/youtube/:type?',
        name: 'Channel List',
        component: YouTubeList
    },
    {
        path: prefix + '/youtube/moderation/:id',
        name: 'Channel Info',
        component: YouTubeInfo
    },
    {
        path: prefix + '/reported-videos',
        name: 'Channel reported video List',
        component: reportedVideosList
    },
    {
        path: prefix + '/reported-video/:videoId',
        name: 'Channel reported video Info',
        component: reportedVideoInfo
    },
];

const router = createRouter({
    history: createWebHistory(), routes,
    linkActiveClass: 'active',
    linkExactActiveClass: 'active'
});

router.beforeEach((to, from) => {
    console.log('TO', to);

    document.title = to.name;
    return true;
});

export default router;