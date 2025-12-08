suppressPackageStartupMessages(library(ggplot2))
suppressPackageStartupMessages(library(magrittr))



reset_data <- function() {
  # columns of all lines tables: xs, ys, xe, ye, alpha
  deleted_lines <<- matrix(nrow = 0, ncol = 6)
  active_lines <<- matrix(c(0, 0, 1, 0, 1, 1), nrow = 1, ncol = 6)
  added_lines <<- matrix(nrow = 0, ncol = 6)
  n_itterations <<- 0
}


# return limits of one line array
get_limits_one <- function(lines_array) {
  return(c(
    min(lines_array[, c(1,3)]),
    max(lines_array[, c(1,3)]),
    min(lines_array[, c(2,4)]),
    max(lines_array[, c(2,4)])
  ))
}

# returns limits of multiple lines arrays
get_limits_multy <- function(list_of_lines_arrays) {
  min_x <- Inf
  max_x <- -Inf
  min_y <- Inf
  max_y <- -Inf
  for(lines_array in list_of_lines_arrays) {
    if( nrow(lines_array)>0) {
      limits <- get_limits_one(lines_array)
      min_x <- min(min_x, limits[1])
      max_x <- max(max_x, limits[2])
      min_y <- min(min_y, limits[3])
      max_y <- max(max_y, limits[4])
    }
  }
  return(c(min_x, max_x, min_y, max_y))
}

# plots all lines in the one lines array
plot_lines_array <- function(lines_array) {
  for(i in 1:nrow(lines_array)) {
    # points( c(lines_array[i,1], lines_array[i,3]), c(lines_array[i,2], lines_array[i,4]))
    segments(lines_array[i,1], lines_array[i,2], lines_array[i,3], lines_array[i,4])
  }
}
# creates a plot and plots all lines in list of arrays
plot_all <- function(list_of_lines_arrays = NA) {
  if(is.na(list_of_lines_arrays)) {
    list_of_lines_arrays <- list(deleted_lines, active_lines, added_lines)
  }
  limits <- get_limits_multy(list_of_lines_arrays)
  plot(1, type="n", xlim=c(limits[1], limits[2]), ylim=c(limits[3], limits[4]), xlab="", ylab="", axes=FALSE, asp = 1)
  for(lines_array in list_of_lines_arrays) {
    if(nrow(lines_array) > 0) {
      plot_lines_array(lines_array)
    }
  }
  grid()
}

suppressPackageStartupMessages(library(plotly))

# plot_ly version of the plot_all function
plot_all_plotly <- function() {
  list_of_lines_arrays <- list(deleted_lines, active_lines, added_lines)
  limits <- get_limits_multy(list_of_lines_arrays)
  
  p <- plot_ly(type = 'scatter', mode = 'lines') %>%
    layout(
      xaxis = list(range = c(limits[1], limits[2]), title = ""),
      yaxis = list(range = c(limits[3], limits[4]), title = "", scaleanchor = "x", scaleratio = 1),
      showlegend = FALSE
    )
  
  for(lines_array in list_of_lines_arrays) {
    if(nrow(lines_array) > 0) {
      for(i in 1:nrow(lines_array)) {
        p <- add_trace(p,
                       x = c(lines_array[i,1], lines_array[i,3]),
                       y = c(lines_array[i,2], lines_array[i,4]),
                       mode = 'lines',
                       line = list(color = 'blue')
        )
      }
    }
  }
  
  p <- p %>% plotly::layout(title = paste(" Itteration #", n_itterations))
  p
}

# splits one of the active lines, add new lines to added_lines list
split_line <- function(i, phi = pi/2, rat = 0.8) {
  # directing angle of the line
  phi0 <- atan2( active_lines[i,4]-active_lines[i,2], active_lines[i,3]-active_lines[i,1])
  len <- sqrt( (active_lines[i,4]-active_lines[i,2])^2 + (active_lines[i,3]-active_lines[i,1])^2 )
  L1 = c( active_lines[i,3], active_lines[i, 4], 
          active_lines[i,3]+len*cos(phi0 + phi/2), active_lines[i, 4]+len*sin(phi0 + phi/2),
          1, 1
  )
  L2 = c( active_lines[i,3], active_lines[i, 4], 
          active_lines[i,3]+cos(phi0 - phi/2), active_lines[i, 4]+sin(phi0 - phi/2),
          1, 1
  )
  added_lines <<- rbind(added_lines, L1)
  added_lines <<- rbind(added_lines, L2)
  deleted_lines <<- rbind(deleted_lines, active_lines[i,])
  active_lines <<- active_lines[-i, ]
  
  if(!is.matrix(active_lines)) {
    active_lines <<- matrix(active_lines, ncol = 6)
  }
}

# Helper function to calculate the 2D cross product of vectors AB and AC
cross_product_2d <- function(Ax, Ay, Bx, By, Cx, Cy) {
  return((By - Ay) * (Cx - Bx) - (Bx - Ax) * (Cy - By))
}

# Main function to check if two segments (A,B) and (C,D) intersect
segments_intersect <- function(L1, L2) {
  xs1 <- L1[1]; ye1 <- L1[4]; xe1 <- L1[3]; ys1 <- L1[2];
  xs2 <- L2[1]; ye2 <- L2[4]; xe2 <- L2[3]; ys2 <- L2[2];
  # Define points
  A <- list(x = xs1, y = ys1)
  B <- list(x = xe1, y = ye1)
  C <- list(x = xs2, y = ys2)
  D <- list(x = xe2, y = ye2)
  
  # Calculate the four orientation values (products of differences)
  d1 <- cross_product_2d(A$x, A$y, B$x, B$y, C$x, C$y)
  d2 <- cross_product_2d(A$x, A$y, B$x, B$y, D$x, D$y)
  d3 <- cross_product_2d(C$x, C$y, D$x, D$y, A$x, A$y)
  d4 <- cross_product_2d(C$x, C$y, D$x, D$y, B$x, B$y)
  
  # General case: check if signs are different for both pairs
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && 
      ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) {
    return(TRUE) # Proper intersection
  }
  
  
  # If none of the above, they do not intersect
  return(FALSE)
}

# Checks if active line intersects with any of deleted
#   False positives are possibe!
# aL - active line
# minX_D, maxX_D, minY_D, maxY_D - vectors of deleted lines limits
intersects_with_deleted <- function(aL, minX_D, maxX_D, minY_D, maxY_D) {
  # filtering X intersections
  mask1 = minX_D < aL["ex"] & aL["ex"] < maxX_D
  mask2 = minX_D < aL["sx"] & aL["sx"] < maxX_D
  mask3 = min(aL["sx"], aL["ex"]) < minX_D & maxX_D < max(aL["sx"], aL["ex"])
  maskX <- mask1 | mask2 | mask3
  
  minY_D_ <- minY_D[maskX]
  maxY_D_ <- maxY_D[maskX]
  mask1_ = minY_D_ < aL["ey"] & aL["ey"] < maxY_D_
  mask2_ = minY_D_ < aL["sy"] & aL["sy"] < maxY_D_
  mask3_ = (min(aL["sy"], aL["ey"]) < minY_D_) & (maxY_D_ < max(aL["sy"], aL["ey"]))
  maskY_ <- mask1_ | mask2_ | mask3_
  any(maskY_)
  
}


# delete lines if they are intersecting
delete_intersecting_lines <- function(debug_print = FALSE, deleted_window = NA) {
  colnames(active_lines) <- c("sx", "sy", "ex", "ey", "a", "c")
  colnames(deleted_lines) <- c("sx", "sy", "ex", "ey", "a", "c")
  
  # precompute deleted lines limits
  iD_max = nrow(deleted_lines)
  if(is.na(deleted_window)) {
    iD_min = 1
  } else {
    iD_min = max(1, iD_max - deleted_window)
  }
  minX_D = pmin(deleted_lines[,"sx"], deleted_lines[,"ex"])
  maxX_D <- pmax(deleted_lines[,"sx"], deleted_lines[,"ex"])
  minY_D = pmin(deleted_lines[,"sy"], deleted_lines[,"ey"])
  maxY_D <- pmax(deleted_lines[,"sy"], deleted_lines[,"ey"])
  
  n_lines <- nrow(active_lines)
  to_delete <- c()
  for(i in 1:(n_lines-1)) {
    # check if intersects with any active lines
    found = FALSE
    for(j in (i+1):n_lines) {
      intersects = segments_intersect(active_lines[i,], active_lines[j,])
      if(intersects) {
        if(debug_print) {
          cat("Deleting intersect of lines ",i, j, "\n")
        }
        to_delete <- c(to_delete, i, j)
        found = TRUE
        break;
      }
    }
    if(found) next; # continue to next active line
    # quick checks if intersects with any of deleted lines
    intersects = intersects_with_deleted(active_lines[i,], minX_D, maxX_D, minY_D, maxY_D)
    if(intersects) {
      if(debug_print) {
        cat("Deleting intersect of active line ",i," with deleted lines\n")
      }
      to_delete <- c(to_delete, i)
      found <- TRUE
      next; # continue to next active line
    }
  }
  if(length(to_delete) > 0) {
    to_delete <- unique(to_delete)
    # deleted_lines <<- rbind(deleted_lines, active_lines[to_delete, ])
    active_lines <<- active_lines[-to_delete, ]
  }
}

step_simulation <- function(phi = pi/2, rat=1, debug = FALSE, deleted_window = NA, alpha_factor = 1, color_factor = 1) {
  if(debug) {
    cat("step_simulation: phi=", phi,"\n")
  }
  n_itterations <<- n_itterations + 1
  while(nrow(active_lines)>0) {
    split_line(1, phi = phi, rat = rat)
  }
  # scaling alpha
  active_lines[,5] <- alpha_factor * active_lines[,5]
  deleted_lines[,5] <<- alpha_factor * deleted_lines[,5]
  # scaling color
  active_lines[,6] <- color_factor * active_lines[,6]
  deleted_lines[,6] <<- color_factor * deleted_lines[,6]
  # adjusting table
  active_lines <<- rbind(active_lines, added_lines)
  added_lines <<- matrix(nrow = 0, ncol = 6)
  delete_intersecting_lines(debug_print = debug, deleted_window = deleted_window)
  # active_lines <<- unique(active_lines)
  deleted_lines <<- unique(deleted_lines)
}

plot_segments_optimized <- function(segments_data = NA) {
  # segments_data is expected to be a matrix/dataframe where each row is:
  # [xs, ys, xe, ye]
  if( is.na(segments_data) ) {
    segments_data <- rbind(deleted_lines, active_lines, added_lines)
  }
  
  # Initialize empty vectors for all X and Y coordinates
  all_x_coords <- c()
  all_y_coords <- c()
  
  # Iterate through each segment and append coordinates, adding NA as a separator
  for (i in 1:nrow(segments_data)) {
    xs <- segments_data[i, 1]
    ys <- segments_data[i, 2]
    xe <- segments_data[i, 3]
    ye <- segments_data[i, 4]
    
    # Append the start X, end X, and a separator NA
    all_x_coords <- c(all_x_coords, xs, xe, NA)
    # Append the start Y, end Y, and a separator NA
    all_y_coords <- c(all_y_coords, ys, ye, NA)
  }
  
  # Plot all segments using a single scatter trace with 'lines' mode
  p <- plot_ly(
    x = all_x_coords, 
    y = all_y_coords, 
    type = 'scatter', 
    mode = 'lines', 
    line = list(color = 'blue', width = 2),
    hoverinfo = 'none' # Optional: turn off hover info for speed
  ) %>%
    layout(
      title = paste(" Itteration #", n_itterations),
      showlegend = FALSE
    )
  
  return(p)
}

plot_all_ggplot <- function(segments_data = NA, 
                            xlims = c(-11, 20), ylims = c(-20,20),
                            min_color = "blue", max_color = NA) {
  # segments_data is expected to be a matrix/dataframe where each row is:
  # [xs, ys, xe, ye, alpha]
  if( any(is.na(segments_data)) ) {
    segments_data <- rbind(deleted_lines, active_lines, added_lines)
  }

  df <- data.frame(segments_data)
  # cat("[DEBUG] Number of segments to plot:", nrow(df), "\n")
  colnames(df) <- c("xs", "ys", "xe", "ye", "alpha", "color")
  
  p <- ggplot(df) +
    geom_segment(aes(x=xs, y=ys, xend=xe, yend=ye, alpha = alpha, colour = color)) +
    coord_fixed() +
    scale_colour_gradient(low = min_color, high = ifelse(is.na(max_color), min_color, max_color)) +
    ggtitle(paste(" Itteration #", n_itterations)) + theme(legend.position="none")
  if(!any(is.na(xlims))) {
    p <- p + xlim(xlims)
  }
  if(!any(is.na(ylims))) {
    p <- p + ylim(ylims)
  }
  return(p)
}
