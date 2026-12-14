import { Box, CssBaseline, ThemeProvider, createTheme, useMediaQuery } from '@mui/material';
import LeftRail from '../../components/client/LeftRail';
import type { RailKey } from '../../types/layout/layout.navigation.type';
import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react';
import useChatLayout from '../../hooks/client/ChatLayout/chatlayout.hook';
import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import ConversationList from '../../components/client/SidePanelLayouts/ConversationList/ConversationList';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../redux/store';
import { connectSocket } from '../../socket/socket';
import { onGetConversations } from '../../redux/client/conversation.redux';

const RingingCallView = lazy(() =>
  import('../../components/client/VideoCall/ringingCall.chat').then((m) => ({
    default: m.RingingCallView,
  }))
);
const VideoCallModal = lazy(() =>
  import('../../components/client/VideoCall/dialogVideoCall.chat').then((m) => ({
    default: m.VideoCallModal,
  }))
);
const Chatbot = lazy(() => import('../../components/client/ChatBot/Chatbot'));
const Setting = lazy(() =>
  import('../../components/client/SidePanelLayouts/Setting/Setting').then((m) => ({
    default: m.Setting,
  }))
);
const GroupsView = lazy(() =>
  import('../../components/client/SidePanelLayouts/Group/Groups').then((m) => ({
    default: m.GroupsView,
  }))
);
const ContactsView = lazy(() =>
  import('../../components/client/SidePanelLayouts/Contact/Contact').then((m) => ({
    default: m.ContactsView,
  }))
);
const MyProfile = lazy(() =>
  import('../../components/client/SidePanelLayouts/Profile/Profile').then((m) => ({
    default: m.MyProfile,
  }))
);

const theme = createTheme({});
type ChatLayoutProps = {
  activeRail?: RailKey;
  onRailChange?: (key: RailKey) => void;
  middlePanel?: ReactNode;
  content?: ReactNode;
};

const getInitialRail = (pathname: string, stateRail?: RailKey): RailKey => {
  if (stateRail) return stateRail;
  if (pathname.includes('/invitation')) return 'contact';
  if (pathname.includes('/report')) return 'settings';
  return 'messages';
};

export default function ChatLayout({
  middlePanel,
  activeRail: propActiveRail,
  onRailChange: propOnRailChange,
  content,
}: ChatLayoutProps = {}) {
  const { conversationId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const reconnectTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMobile = useMediaQuery('(max-width:600px)');

  const [internalActiveRail, setInternalActiveRail] = useState<RailKey>(() =>
    getInitialRail(location.pathname, (location.state as { rail?: RailKey } | null)?.rail)
  );

  const activeRail = propActiveRail ?? internalActiveRail;
  const { ui, handler } = useChatLayout(activeRail);

  const handleRailChange = (nextRail: RailKey) => {
    if (propOnRailChange) {
      propOnRailChange(nextRail);
      return;
    }

    setInternalActiveRail(nextRail);

    if (
      (location.pathname.includes('/invitation') && nextRail !== 'contact') ||
      (location.pathname.includes('/report') && nextRail !== 'settings')
    ) {
      navigate('/chat', { state: { rail: nextRail } });
    }
  };

  useEffect(() => {
    if (propActiveRail !== undefined) return;
    const stateRail = (location.state as { rail?: RailKey } | null)?.rail;
    if (stateRail) {
      const timer = setTimeout(() => setInternalActiveRail(stateRail), 0);
      return () => clearTimeout(timer);
    }
    if (location.pathname.includes('/invitation')) {
      const timer = setTimeout(() => setInternalActiveRail('contact'), 0);
      return () => clearTimeout(timer);
    }
    if (location.pathname.includes('/report')) {
      const timer = setTimeout(() => setInternalActiveRail('settings'), 0);
      return () => clearTimeout(timer);
    }
  }, [location.pathname, location.state, propActiveRail]);

  useEffect(() => {
    if (propActiveRail !== undefined) return;
    const socket = connectSocket();
    if (!socket?.io) return;

    const syncConversations = () => {
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
      }

      reconnectTimeout.current = setTimeout(() => {
        dispatch(onGetConversations());
        reconnectTimeout.current = null;
      }, 500);
    };

    socket.io.on('reconnect', syncConversations);

    return () => {
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
        reconnectTimeout.current = null;
      }

      socket.io.off('reconnect', syncConversations);
    };
  }, [dispatch, propActiveRail]);

  const renderMiddlePanel = () => {
    switch (activeRail) {
      case 'profile':
        return <MyProfile />;
      case 'messages':
        return <ConversationList />;
      case 'groups':
        return <GroupsView />;
      case 'contact':
        return <ContactsView />;
      case 'settings':
        return <Setting onRailChange={handleRailChange} />;
      default:
        return <ConversationList />;
    }
  };

  const isChatActive =
    !!conversationId ||
    location.pathname.includes('/invitation') ||
    location.pathname.includes('/report');

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <Box
        sx={{
          position: isMobile ? 'fixed' : 'relative',
          inset: isMobile ? 0 : 'auto',
          width: '100%',
          height: '100dvh',
          overflow: 'hidden',
          overscrollBehavior: 'none',
          bgcolor: '#f5f5f7',
        }}
      >
        {/* Chỉ hiển thị LeftRail trên mobile khi không mở chi tiết chat */}
        {(!isMobile || !isChatActive) && (
          <LeftRail activeRail={activeRail} onChange={handleRailChange} />
        )}

        <Box
          sx={{
            ml: isMobile ? 0 : { sm: '88px', md: '96px' },
            px: isMobile ? (isChatActive ? 0 : 1.5) : 3,
            py: isMobile ? (isChatActive ? 0 : 1.5) : 3,
            pb: isMobile && !isChatActive ? '80px' : isMobile ? 0 : 3, // Chừa khoảng trống cho bottom rail khi ở danh sách chat
            height: '100%',
            overflow: 'hidden',
            display: 'flex',
            gap: isMobile ? 0 : 3,
            alignItems: 'stretch',
            boxSizing: 'border-box',
          }}
        >
          {/* Middle Panel Container */}
          {(!isMobile || !isChatActive) && (
            <Box
              sx={{
                width: isMobile ? '100%' : { sm: 360, md: 400, lg: 420 },
                flexShrink: 0,
                minHeight: 0,
              }}
            >
              {middlePanel ?? (
                <Suspense fallback={null}>{renderMiddlePanel()}</Suspense>
              )}
            </Box>
          )}

          {/* Content Panel Container */}
          {(!isMobile || isChatActive) && (
            <Box
              component="main"
              sx={{
                flex: 1,
                minWidth: 0,
                minHeight: 0,
                width: isMobile ? '100%' : 'auto',
              }}
            >
              {content ?? <Outlet />}
            </Box>
          )}
        </Box>
      </Box>

      {ui.incomingCall.isOpen && (
        <Suspense fallback={null}>
          <RingingCallView
            isOpen={ui.incomingCall.isOpen}
            userData={ui.incomingCall.userData}
            onDecline={() => handler.declineCall()}
            onAccept={() => handler.acceptCall()}
            callType={ui.incomingCall.type ?? 'voice'}
          />
        </Suspense>
      )}

      {ui.isCallModalOpen.isOpen && (
        <Suspense fallback={null}>
          <VideoCallModal
            isOpen={ui.isCallModalOpen.isOpen}
            type={ui.isCallModalOpen.type}
            handleClose={handler.closeCallModal}
            userData={ui.isCallModalOpen.targetUser || ui.incomingCall.userData || ui.userData}
          />
        </Suspense>
      )}

      {(!isMobile || !isChatActive) && (
        <Suspense fallback={null}>
          <Chatbot />
        </Suspense>
      )}
    </ThemeProvider>
  );
}
