import * as React from 'react'
import { styled } from '@mui/material/styles'
import {
  Button,
  IconButton,
  Dialog,
  ListItemText,
  ListItem,
  List,
  Divider,
  AppBar,
  Toolbar,
  Typography,
  Grid
} from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import {blue} from "@mui/material/colors"
import { makeStyles } from "@mui/material/styles"

const PREFIX = 'SelfieDialog'

const classes = {
  root: `${PREFIX}-root`,
  padding: `${PREFIX}-padding`,
  margin: `${PREFIX}-margin`,
  button: `${PREFIX}-button`,
  appBar: `${PREFIX}-appBar`,
  title: `${PREFIX}-title`
}

const StyledDialog = styled(Dialog)((
  {
    theme
  }
) => ({
  [`& .${classes.root}`]: {
    flexGrow: 1,
    padding: theme.spacing(2),
  },

  [`& .${classes.padding}`]: {
    padding: theme.spacing(2),
  },

  [`& .${classes.margin}`]: {
    margin: theme.spacing(2),
  },

  [`& .${classes.button}`]: {
    margin: theme.spacing(1),
  },

  [`& .${classes.appBar}`]: {
    position: 'relative',
  },

  [`& .${classes.title}`]: {
    marginLeft: theme.spacing(2),
    flex: 1,
  }
}))

function SelfieDialog (props) {
  const {open, handleClose, Transition, screenshotBase64} = props

  return (
    <StyledDialog
      fullScreen
      open={open}
      onClose={handleClose}
      TransitionComponent={Transition}
    >
      <AppBar className={classes.appBar}>
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="close"
            onClick={handleClose}
          >
            <CloseIcon />
          </IconButton>
          <Typography variant="h6" className={classes.title}>
            Sound
          </Typography>
          <Button autoFocus color="inherit" onClick={handleClose}>
            save
          </Button>
        </Toolbar>
      </AppBar>

      <div className={classes.root}>
        <Grid
          container
          spacing={2}
          alignItems="center"
          justifyContent="center"
        >
          <Grid
            item
            xs={12} sm={12} md={6}>
            <Typography
              component="div"
              sx={{ height: '100%' }}
            >
              <img
                src={screenshotBase64 ? screenshotBase64 : "personnel.png"}
                className="invert"
                height="auto"
                width="100%"
                alt="user-screenshot"
              />
            </Typography>
          </Grid>
          <Grid
            item
            xs={12} sm={12} md={6}>

          </Grid>
        </Grid>
      </div>
    </StyledDialog>
  );
}

export default SelfieDialog