import * as React from 'react';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { Link } from "react-router-dom";
import {
  Assignment,
  Dashboard,
  LoyaltyOutlined, 
  AnalyticsSharp,
  LocalLibrary,
  Category,
  People,
  Person,
  Map,
  SpeakerNotes,
  Subscriptions
} from '@mui/icons-material';


export const mainListItems = (
  <React.Fragment>
    <Link to="/">
      <ListItemButton sx={{ color: "black" }}>
        <ListItemIcon>
          <Dashboard />
        </ListItemIcon>
        <ListItemText primary="Dashboard" primaryTypographyProps={{ sx: { color: 'text.primary' } }} />
      </ListItemButton>
    </Link>

    <Link to="/books">
      <ListItemButton sx={{ color: "black" }}>
        <ListItemIcon>
          <LocalLibrary />
        </ListItemIcon>
        <ListItemText primary="Books" primaryTypographyProps={{ sx: { color: 'text.primary' } }}/>
      </ListItemButton>
    </Link>

    <Link to="/authors">
      <ListItemButton sx={{ color: "black" }}>
        <ListItemIcon>
          <People/>
        </ListItemIcon>
        <ListItemText primary="Authors" primaryTypographyProps={{ sx: { color: 'text.primary' } }} />
      </ListItemButton>
    </Link>

    <Link to="/categories">
      <ListItemButton sx={{ color: "black" }}>
        <ListItemIcon>
          <Category/>
        </ListItemIcon>
        <ListItemText primary="Categories" primaryTypographyProps={{ sx: { color: 'text.primary' } }} />
      </ListItemButton>
    </Link>
  </React.Fragment>
);

export const mainListItemsSignedOut = (
  <React.Fragment>
    <ListItemButton sx={{ color: "black" }}>
      <ListItemIcon>
        <Dashboard />
      </ListItemIcon>
      <ListItemText primary="Introduction" primaryTypographyProps={{ sx: { color: 'text.primary' } }} />
    </ListItemButton>
    <Link to="/signup">
      <ListItemButton sx={{ color: "black" }}>
        <ListItemIcon>
          <Dashboard />
        </ListItemIcon>
        <ListItemText primary="Sign Up" primaryTypographyProps={{ sx: { color: 'text.primary' } }} />
      </ListItemButton>
    </Link>
    <Link to="/login">
      <ListItemButton sx={{ color: "black" }}>
        <ListItemIcon>
          <Dashboard />
        </ListItemIcon>
        <ListItemText primary="Login" primaryTypographyProps={{ sx: { color: 'text.primary' } }} />
      </ListItemButton>
    </Link>

  </React.Fragment>
);

export const secondaryListItems = (
  <React.Fragment>
    <Link to="/notes">
      <ListItemButton sx={{ color: "black" }}>
        <ListItemIcon>
          <Assignment/>
        </ListItemIcon>
        <ListItemText primary="My Essays" primaryTypographyProps={{ sx: { color: 'text.primary' } }} />
      </ListItemButton>
    </Link>
    <Link to="/annotations">
      <ListItemButton sx={{ color: "black" }}>
        <ListItemIcon>
          <SpeakerNotes/>
        </ListItemIcon>
        <ListItemText primary="My Annotations" primaryTypographyProps={{ sx: { color: 'text.primary' } }} />
      </ListItemButton>
    </Link>
    <Link to="/subscriptions">
      <ListItemButton sx={{ color: "black" }}>
        <ListItemIcon>
          <Subscriptions />
        </ListItemIcon>
        <ListItemText primary="Subscription" primaryTypographyProps={{ sx: { color: 'text.primary' } }} />
      </ListItemButton>
    </Link>
    <Link to="/profile">
      <ListItemButton sx={{ color: "black" }}>
        <ListItemIcon>
          <Person />
        </ListItemIcon>
        <ListItemText primary="Profile" primaryTypographyProps={{ sx: { color: 'text.primary' } }} />
      </ListItemButton>
    </Link>
    
  </React.Fragment>
);

export const proListItems = (
  <React.Fragment>
    <Link to="/statistics">
      <ListItemButton sx={{ color: "black" }}>
        <ListItemIcon>
          <AnalyticsSharp/>
        </ListItemIcon>
        <ListItemText primary="Stats" primaryTypographyProps={{ sx: { color: 'text.primary' } }}/>
        <LoyaltyOutlined sx={{ height: 23, marginRight: 1, color: 'silver' }} />
      </ListItemButton>
    </Link>
    <Link to="/mindmap">
      <ListItemButton sx={{ color: "black" }}>
        <ListItemIcon>
          <Map />
        </ListItemIcon>
        <ListItemText primary="Mind Map" primaryTypographyProps={{ sx: { color: 'text.primary' } }}/>
        <LoyaltyOutlined sx={{ height: 23, marginRight: 1, color: 'silver' }} />
      </ListItemButton>
    </Link>
  </React.Fragment>
)