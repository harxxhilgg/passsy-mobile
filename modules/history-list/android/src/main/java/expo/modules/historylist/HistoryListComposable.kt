@file:OptIn(ExperimentalMaterial3ExpressiveApi::class)

package expo.modules.historylist

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material.icons.rounded.FilterList
import androidx.compose.material.icons.rounded.History
import androidx.compose.material3.ContainedLoadingIndicator
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.material3.pulltorefresh.PullToRefreshDefaults
import androidx.compose.material3.pulltorefresh.rememberPullToRefreshState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.path
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.SubcomposeAsyncImage
import kotlin.math.roundToInt
import kotlinx.coroutines.launch

private val DELETE_ACTION_WIDTH = 86.dp

/** Exact Lucide `Globe` icon path (24x24 viewport) so History rows match `VaultFavicon`. */
private val LucideGlobe: ImageVector by lazy {
  ImageVector.Builder(
    name = "LucideGlobe",
    defaultWidth = 24.dp,
    defaultHeight = 24.dp,
    viewportWidth = 24f,
    viewportHeight = 24f,
  ).apply {
    path(
      stroke = SolidColor(Color.Black),
      strokeLineWidth = 1.9f,
      strokeLineCap = StrokeCap.Round,
      strokeLineJoin = StrokeJoin.Round,
    ) {
      moveTo(22f, 12f)
      arcToRelative(10f, 10f, 0f, true, true, -20f, 0f)
      arcToRelative(10f, 10f, 0f, true, true, 20f, 0f)
      close()
    }
    path(
      stroke = SolidColor(Color.Black),
      strokeLineWidth = 1.9f,
      strokeLineCap = StrokeCap.Round,
      strokeLineJoin = StrokeJoin.Round,
    ) {
      moveTo(12f, 2f)
      arcToRelative(14.5f, 14.5f, 0f, false, false, 0f, 20f)
      arcToRelative(14.5f, 14.5f, 0f, false, false, 0f, -20f)
    }
    path(
      stroke = SolidColor(Color.Black),
      strokeLineWidth = 1.9f,
      strokeLineCap = StrokeCap.Round,
      strokeLineJoin = StrokeJoin.Round,
    ) {
      moveTo(2f, 12f)
      horizontalLineTo(22f)
    }
  }.build()
}
private val PARTIAL_SWIPE_THRESHOLD = 44.dp
private const val FULL_SWIPE_RATIO = 0.55f

private fun groupedItemShape(index: Int, count: Int): RoundedCornerShape {
  if (count <= 1) {
    return RoundedCornerShape(20.dp)
  }
  return when (index) {
    0 -> RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp, bottomStart = 5.dp, bottomEnd = 5.dp)
    count - 1 -> RoundedCornerShape(topStart = 5.dp, topEnd = 5.dp, bottomStart = 20.dp, bottomEnd = 20.dp)
    else -> RoundedCornerShape(5.dp)
  }
}

private fun actionBadgeLabel(action: String): String = when (action) {
  "added" -> "Added"
  "updated" -> "Updated"
  else -> "Deleted"
}

@Composable
fun HistoryListScreenContent(
  state: HistoryListState,
  onRefresh: () -> Unit,
  onDelete: (String) -> Unit,
  onOpenFilter: () -> Unit,
) {
  val colors = state.colors
  val pullToRefreshState = rememberPullToRefreshState()

  PullToRefreshBox(
    isRefreshing = state.isRefreshing,
    onRefresh = onRefresh,
    state = pullToRefreshState,
    contentAlignment = Alignment.TopCenter,
    modifier = Modifier
      .fillMaxSize()
      .background(Color(colors.background)),
    indicator = {
      PullToRefreshDefaults.LoadingIndicator(
        isRefreshing = state.isRefreshing,
        state = pullToRefreshState,
        color = Color(colors.primary),
        containerColor = Color(colors.surfaceContainerHighest),
      )
    },
  ) {
    LazyColumn(
      modifier = Modifier.fillMaxSize(),
      contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 32.dp),
      verticalArrangement = Arrangement.spacedBy(3.dp),
    ) {
      item(key = "__header__") {
        Row(
          modifier = Modifier
            .fillMaxWidth()
            .padding(start = 2.dp, top = 4.dp, bottom = 10.dp),
          horizontalArrangement = Arrangement.SpaceBetween,
          verticalAlignment = Alignment.CenterVertically,
        ) {
          Text(
            text = "RECENT ACTIVITY",
            color = Color(colors.onSurfaceVariant),
            fontSize = 12.sp,
            fontWeight = FontWeight.Bold,
            letterSpacing = 0.6.sp,
          )

          Surface(
            onClick = onOpenFilter,
            shape = CircleShape,
            color = if (state.isFiltered) Color(colors.surfaceContainerHigh) else Color(colors.surfaceContainer),
          ) {
            Row(
              modifier = Modifier.padding(horizontal = 22.dp, vertical = 8.dp),
              horizontalArrangement = Arrangement.spacedBy(6.dp),
              verticalAlignment = Alignment.CenterVertically,
            ) {
              Icon(
                imageVector = Icons.Rounded.FilterList,
                contentDescription = "Filter activity",
                tint = if (state.isFiltered) Color(colors.onSurface) else Color(colors.onSurfaceVariant),
                modifier = Modifier.size(16.dp),
              )
              if (state.isFiltered && !state.filterLabel.isNullOrEmpty()) {
                Text(
                  text = state.filterLabel,
                  color = Color(colors.onSurface),
                  fontSize = 12.sp,
                  fontWeight = FontWeight.Medium,
                )
              }
            }
          }
        }
      }

      if (state.items.isEmpty()) {
        item(key = "__empty__") {
          if (state.isSyncing) {
            Box(
              modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 80.dp),
              contentAlignment = Alignment.Center,
            ) {
              ContainedLoadingIndicator(
                modifier = Modifier.size(40.dp),
                indicatorColor = Color(colors.primary),
                containerColor = Color(colors.surfaceContainerHigh),
              )
            }
          } else {
            Surface(
              shape = RoundedCornerShape(25.dp),
              color = Color(colors.surfaceContainer),
              border = BorderStroke(1.dp, Color(colors.outlineVariant)),
              modifier = Modifier
                .fillMaxWidth()
                .padding(top = 24.dp),
            ) {
              Column(
                modifier = Modifier
                  .fillMaxWidth()
                  .padding(18.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
              ) {
                Box(
                  modifier = Modifier
                    .size(36.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(colors.surfaceContainerHigh)),
                  contentAlignment = Alignment.Center,
                ) {
                  Icon(
                    imageVector = Icons.Rounded.History,
                    contentDescription = null,
                    tint = Color(colors.onSurfaceVariant),
                    modifier = Modifier.size(21.dp),
                  )
                }
                Text(
                  text = if (state.isFiltered) "No matching activity" else "No activity yet",
                  color = Color(colors.onSurface),
                  fontSize = 17.sp,
                  fontWeight = FontWeight.SemiBold,
                  textAlign = TextAlign.Center,
                  modifier = Modifier.padding(top = 14.dp),
                )
                Text(
                  text = if (state.isFiltered) {
                    "No activity matches the selected filter."
                  } else {
                    "Your recent vault changes will appear here."
                  },
                  color = Color(colors.onSurfaceVariant),
                  fontSize = 13.5.sp,
                  textAlign = TextAlign.Center,
                  modifier = Modifier.padding(top = 5.dp),
                )
                if (state.isFiltered) {
                  TextButton(
                    onClick = onOpenFilter,
                    modifier = Modifier.padding(top = 6.dp),
                  ) {
                    Text(
                      text = "Change filter",
                      color = Color(colors.primary),
                      fontSize = 13.5.sp,
                      fontWeight = FontWeight.Medium,
                    )
                  }
                }
              }
            }
          }
        }
      } else {
        itemsIndexed(
          items = state.items,
          key = { _, item -> item.id },
        ) { index, item ->
          SwipeableHistoryRow(
            item = item,
            index = index,
            totalCount = state.items.size,
            colors = colors,
            onDelete = { onDelete(item.id) },
            modifier = Modifier.animateItem(),
          )
        }
      }
    }
  }
}

@Composable
private fun SwipeableHistoryRow(
  item: HistoryItemRecord,
  index: Int,
  totalCount: Int,
  colors: HistoryThemeColors,
  onDelete: () -> Unit,
  modifier: Modifier = Modifier,
) {
  val density = LocalDensity.current
  val haptic = LocalHapticFeedback.current
  val scope = rememberCoroutineScope()

  val deleteActionWidthPx = with(density) { DELETE_ACTION_WIDTH.toPx() }
  val partialThresholdPx = with(density) { PARTIAL_SWIPE_THRESHOLD.toPx() }
  val cornerOverlapPx = with(density) { 24.dp.toPx() }

  var rowWidthPx by remember { mutableFloatStateOf(0f) }
  val offsetX = remember(item.id) { Animatable(0f) }
  var hasDeleted by remember(item.id) { mutableStateOf(false) }
  var didVibrateFull by remember(item.id) { mutableStateOf(false) }

  val shape = groupedItemShape(index, totalCount)
  val revealedPx = (-offsetX.value).coerceAtLeast(0f)

  val badgeBg = when (item.action) {
    "added" -> Color(colors.addedBg)
    "updated" -> Color(colors.updatedBg)
    else -> Color(colors.deletedBg)
  }
  val badgeFg = when (item.action) {
    "added" -> Color(colors.addedFg)
    "updated" -> Color(colors.updatedFg)
    else -> Color(colors.deletedFg)
  }

  Box(
    modifier = modifier
      .fillMaxWidth()
      .clip(shape)
      .background(Color(colors.surfaceContainer))
      .onSizeChanged { size ->
        if (size.width > 0) {
          rowWidthPx = size.width.toFloat()
        }
      },
  ) {
    if (revealedPx > 0.5f) {
      val trayWidthDp = with(density) { (revealedPx + cornerOverlapPx).toDp() }
      val contentProgress = ((revealedPx - with(density) { 12.dp.toPx() }) /
        (deleteActionWidthPx * 0.7f - with(density) { 12.dp.toPx() })).coerceIn(0f, 1f)
      val contentScale = 0.85f + 0.15f * contentProgress

      Box(
        modifier = Modifier
          .matchParentSize(),
        contentAlignment = Alignment.CenterEnd,
      ) {
        Box(
          modifier = Modifier
            .width(trayWidthDp)
            .fillMaxHeight()
            .background(Color(colors.error)),
          contentAlignment = Alignment.CenterEnd,
        ) {
          Surface(
            onClick = {
              if (hasDeleted) return@Surface
              hasDeleted = true
              haptic.performHapticFeedback(HapticFeedbackType.LongPress)
              scope.launch {
                val targetWidth = if (rowWidthPx > 0f) rowWidthPx else 1000f
                offsetX.animateTo(-targetWidth, tween(durationMillis = 150))
                onDelete()
              }
            },
            color = Color.Transparent,
            modifier = Modifier
              .width(DELETE_ACTION_WIDTH)
              .fillMaxHeight(),
          ) {
            Column(
              modifier = Modifier
                .fillMaxSize()
                .alpha(contentProgress)
                .scale(contentScale),
              horizontalAlignment = Alignment.CenterHorizontally,
              verticalArrangement = Arrangement.spacedBy(3.dp, Alignment.CenterVertically),
            ) {
              Icon(
                imageVector = Icons.Outlined.Delete,
                contentDescription = "Delete ${item.site} from history",
                tint = Color(colors.onError),
                modifier = Modifier.size(18.dp),
              )
              Text(
                text = "Delete",
                color = Color(colors.onError),
                fontSize = 11.sp,
                fontWeight = FontWeight.SemiBold,
              )
            }
          }
        }
      }
    }

    Row(
      modifier = Modifier
        .fillMaxWidth()
        .heightIn(min = 72.dp)
        .offset { IntOffset(offsetX.value.roundToInt(), 0) }
        .clip(shape)
        .background(Color(colors.surfaceContainer))
        .pointerInput(item.id, rowWidthPx) {
          detectHorizontalDragGestures(
            onDragStart = {
              didVibrateFull = false
            },
            onHorizontalDrag = { change, dragAmount ->
              if (hasDeleted) return@detectHorizontalDragGestures
              change.consume()
              val maxSlide = if (rowWidthPx > 0f) rowWidthPx else 1000f
              val next = (offsetX.value + dragAmount).coerceIn(-maxSlide, 0f)
              scope.launch {
                offsetX.snapTo(next)
              }
              val isPastFull = next <= -maxSlide * FULL_SWIPE_RATIO
              if (isPastFull && !didVibrateFull) {
                didVibrateFull = true
                haptic.performHapticFeedback(HapticFeedbackType.LongPress)
              } else if (!isPastFull && didVibrateFull) {
                didVibrateFull = false
              }
            },
            onDragEnd = {
              if (hasDeleted) return@detectHorizontalDragGestures
              val maxSlide = if (rowWidthPx > 0f) rowWidthPx else 1000f
              val current = offsetX.value
              scope.launch {
                when {
                  current <= -maxSlide * FULL_SWIPE_RATIO -> {
                    hasDeleted = true
                    if (!didVibrateFull) {
                      didVibrateFull = true
                      haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                    }
                    offsetX.animateTo(-maxSlide, tween(durationMillis = 160))
                    onDelete()
                  }
                  current <= -partialThresholdPx -> {
                    offsetX.animateTo(-deleteActionWidthPx, tween(durationMillis = 180))
                  }
                  else -> {
                    offsetX.animateTo(0f, tween(durationMillis = 180))
                  }
                }
              }
            },
            onDragCancel = {
              if (hasDeleted) return@detectHorizontalDragGestures
              scope.launch {
                offsetX.animateTo(0f, tween(durationMillis = 180))
              }
            },
          )
        }
        .padding(horizontal = 16.dp, vertical = 13.dp),
      horizontalArrangement = Arrangement.spacedBy(14.dp),
      verticalAlignment = Alignment.CenterVertically,
    ) {
      HistoryFavicon(faviconUrl = item.faviconUrl, site = item.site, colors = colors)

      Row(
        modifier = Modifier.weight(1f),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Text(
          text = item.site,
          color = Color(colors.onSurface),
          fontSize = 15.sp,
          fontWeight = FontWeight.Medium,
          maxLines = 1,
          overflow = TextOverflow.Ellipsis,
          modifier = Modifier.weight(1f, fill = false),
        )

        Box(
          modifier = Modifier
            .clip(CircleShape)
            .background(badgeBg)
            .padding(horizontal = 8.dp, vertical = 2.dp),
        ) {
          Text(
            text = actionBadgeLabel(item.action),
            color = badgeFg,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
          )
        }
      }

      Text(
        text = item.timeLabel,
        color = Color(colors.onSurfaceVariant),
        fontSize = 12.sp,
        fontWeight = FontWeight.Medium,
      )
    }
  }
}

@Composable
private fun HistoryFavicon(
  faviconUrl: String?,
  site: String,
  colors: HistoryThemeColors,
) {
  Box(
    modifier = Modifier
      .size(42.dp)
      .clip(CircleShape)
      .background(Color(colors.background)),
    contentAlignment = Alignment.Center,
  ) {
    if (!faviconUrl.isNullOrEmpty()) {
      SubcomposeAsyncImage(
        model = faviconUrl,
        contentDescription = site,
        contentScale = ContentScale.Fit,
        modifier = Modifier
          .size(22.dp)
          .clip(CircleShape),
        error = {
          Icon(
            imageVector = LucideGlobe,
            contentDescription = null,
            tint = Color(colors.onSurfaceVariant),
            modifier = Modifier.size(20.dp),
          )
        },
        loading = {
          Icon(
            imageVector = LucideGlobe,
            contentDescription = null,
            tint = Color(colors.onSurfaceVariant),
            modifier = Modifier.size(20.dp),
          )
        },
      )
    } else {
      Icon(
        imageVector = LucideGlobe,
        contentDescription = null,
        tint = Color(colors.onSurfaceVariant),
        modifier = Modifier.size(20.dp),
      )
    }
  }
}
